import type { DataSource } from 'typeorm';
import {
  BusinessRuleError,
  ConflictError,
} from '../src/common/errors/domain-errors.js';
import { AttachmentSchema } from '../src/modules/attachments/repositories/attachment.schema.js';
import { TypeOrmAttachmentsRepository } from '../src/modules/attachments/repositories/typeorm-attachments.repository.js';
import { CommentSchema } from '../src/modules/comments/repositories/comment.schema.js';
import { TypeOrmCommentsRepository } from '../src/modules/comments/repositories/typeorm-comments.repository.js';
import { ProjectRole } from '../src/modules/projects/enums/project-role.enum.js';
import { ProjectMemberSchema } from '../src/modules/projects/repositories/project-member.schema.js';
import { ProjectSchema } from '../src/modules/projects/repositories/project.schema.js';
import { TypeOrmProjectMembersRepository } from '../src/modules/projects/repositories/typeorm-project-members.repository.js';
import { TypeOrmProjectsRepository } from '../src/modules/projects/repositories/typeorm-projects.repository.js';
import { TaskStatus } from '../src/modules/tasks/enums/task-status.enum.js';
import { TaskSchema } from '../src/modules/tasks/repositories/task.schema.js';
import { TypeOrmTasksRepository } from '../src/modules/tasks/repositories/typeorm-tasks.repository.js';
import { TypeOrmUsersRepository } from '../src/modules/users/repositories/typeorm-users.repository.js';
import { UserSchema } from '../src/modules/users/repositories/user.schema.js';
import { createTestDataSource } from './test-database.js';

let dataSource: DataSource;
let users: TypeOrmUsersRepository;
let projects: TypeOrmProjectsRepository;
let members: TypeOrmProjectMembersRepository;
let tasks: TypeOrmTasksRepository;
let comments: TypeOrmCommentsRepository;
let attachments: TypeOrmAttachmentsRepository;

const page = { page: 1, pageSize: 50 };
let counter = 0;
const newUser = () =>
  users.create({
    email: `User${++counter}@Example.com`,
    fullName: `User ${counter}`,
    passwordHash: 'x',
  });

beforeAll(async () => {
  dataSource = await createTestDataSource();
  users = new TypeOrmUsersRepository(dataSource.getRepository(UserSchema));
  projects = new TypeOrmProjectsRepository(
    dataSource.getRepository(ProjectSchema),
    dataSource,
  );
  members = new TypeOrmProjectMembersRepository(
    dataSource.getRepository(ProjectMemberSchema),
  );
  tasks = new TypeOrmTasksRepository(dataSource.getRepository(TaskSchema));
  comments = new TypeOrmCommentsRepository(
    dataSource.getRepository(CommentSchema),
  );
  attachments = new TypeOrmAttachmentsRepository(
    dataSource.getRepository(AttachmentSchema),
  );
});

afterAll(() => dataSource?.destroy());

describe('migrations', () => {
  it('match the entity schemas', async () => {
    const pending = await dataSource.driver.createSchemaBuilder().log();
    expect(pending.upQueries.map((query) => query.query)).toEqual([]);
  });
});

describe('users', () => {
  it('stores email in lower case and finds it case-insensitively', async () => {
    const user = await newUser();
    expect(user.email).toBe(user.email.toLowerCase());
    expect((await users.findByEmail(user.email.toUpperCase()))?.id).toBe(
      user.id,
    );
  });

  it('rejects a duplicate email', async () => {
    const user = await newUser();
    await expect(
      users.create({
        email: user.email.toUpperCase(),
        fullName: 'X',
        passwordHash: 'x',
      }),
    ).rejects.toMatchObject({ code: 'EMAIL_TAKEN' });
  });

  it('loads many users in one call', async () => {
    const [a, b] = [await newUser(), await newUser()];
    const found = await users.findByIds([
      a.id,
      b.id,
      a.id,
      '00000000-0000-4000-8000-000000000000',
    ]);
    expect(found.map((u) => u.id).sort()).toEqual([a.id, b.id].sort());
    expect(await users.findByIds([])).toEqual([]);
  });

  it('deactivates once', async () => {
    const user = await newUser();
    expect(await users.deactivate(user.id)).toBe(true);
    expect(await users.deactivate(user.id)).toBe(false);
  });
});

describe('projects and members', () => {
  it('creates a project with the owner as manager', async () => {
    const owner = await newUser();
    const project = await projects.create({
      name: 'Bridge',
      description: null,
      ownerId: owner.id,
    });
    expect(await members.find(project.id, owner.id)).toMatchObject({
      role: ProjectRole.Manager,
    });
  });

  it('lists only the member’s projects and hides archived ones', async () => {
    const owner = await newUser();
    const active = await projects.create({
      name: 'Active',
      description: null,
      ownerId: owner.id,
    });
    const archived = await projects.create({
      name: 'Old',
      description: null,
      ownerId: owner.id,
    });
    await projects.archive(archived.id);

    const visible = await projects.find({ memberId: owner.id }, page);
    expect(visible.items.map((p) => p.id)).toEqual([active.id]);
    const all = await projects.find(
      { memberId: owner.id, includeArchived: true },
      page,
    );
    expect(all.total).toBe(2);
  });

  it('rejects a duplicate member and removing the owner', async () => {
    const owner = await newUser();
    const project = await projects.create({
      name: 'P',
      description: null,
      ownerId: owner.id,
    });
    await expect(
      members.add(project.id, owner.id, ProjectRole.Member),
    ).rejects.toBeInstanceOf(ConflictError);
    await expect(members.remove(project.id, owner.id)).rejects.toMatchObject({
      code: 'OWNER_CANNOT_LEAVE',
    });
  });

  it('transfers ownership only to a member', async () => {
    const owner = await newUser();
    const other = await newUser();
    const project = await projects.create({
      name: 'P',
      description: null,
      ownerId: owner.id,
    });
    await expect(
      projects.transferOwnership(project.id, other.id),
    ).rejects.toMatchObject({ code: 'NEW_OWNER_NOT_MEMBER' });

    await expect(
      projects.transferOwnership(
        project.id,
        '00000000-0000-4000-8000-000000000000',
      ),
    ).rejects.toMatchObject({ code: 'NEW_OWNER_NOT_MEMBER' });

    await members.add(project.id, other.id, ProjectRole.Viewer);
    expect(
      (await projects.transferOwnership(project.id, other.id))?.ownerId,
    ).toBe(other.id);
    expect(await members.find(project.id, other.id)).toMatchObject({
      role: ProjectRole.Manager,
    });
  });
});

describe('tasks', () => {
  async function projectWithMember() {
    const owner = await newUser();
    const member = await newUser();
    const project = await projects.create({
      name: 'P',
      description: null,
      ownerId: owner.id,
    });
    await members.add(project.id, member.id, ProjectRole.Member);
    return { owner, member, project };
  }

  it('requires the assignee to be a project member', async () => {
    const { owner, project } = await projectWithMember();
    const outsider = await newUser();
    await expect(
      tasks.create({
        projectId: project.id,
        title: 'T',
        description: null,
        reporterId: owner.id,
        assigneeId: outsider.id,
        dueDate: null,
      }),
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it('unassigns the tasks of a removed member', async () => {
    const { owner, member, project } = await projectWithMember();
    const task = await tasks.create({
      projectId: project.id,
      title: 'T',
      description: null,
      reporterId: owner.id,
      assigneeId: member.id,
      dueDate: null,
    });
    await members.remove(project.id, member.id);
    expect(await tasks.findById(task.id)).toMatchObject({
      assigneeId: null,
      projectId: project.id,
    });
  });

  it('filters by status, assignee and overdue', async () => {
    const { owner, member, project } = await projectWithMember();
    const yesterday = new Date(Date.now() - 86_400_000);
    const base = {
      projectId: project.id,
      description: null,
      reporterId: owner.id,
    };
    const overdue = await tasks.create({
      ...base,
      title: 'Overdue',
      assigneeId: member.id,
      dueDate: yesterday,
    });
    await tasks.create({
      ...base,
      title: 'Done late',
      status: TaskStatus.Done,
      assigneeId: member.id,
      dueDate: yesterday,
    });
    const unassigned = await tasks.create({
      ...base,
      title: 'Free',
      assigneeId: null,
      dueDate: null,
    });

    const ids = async (filter: Parameters<typeof tasks.find>[0]) =>
      (await tasks.find({ projectId: project.id, ...filter }, page)).items.map(
        (t) => t.id,
      );

    expect(await ids({ overdue: true })).toEqual([overdue.id]);
    expect(await ids({ assigneeId: null })).toEqual([unassigned.id]);
    expect(await ids({ statuses: [TaskStatus.Done] })).toHaveLength(1);
    expect(await ids({ assigneeId: member.id })).toHaveLength(2);
  });
});

describe('comments and attachments', () => {
  it('lists comments oldest first and keeps bigint file sizes exact', async () => {
    const owner = await newUser();
    const project = await projects.create({
      name: 'P',
      description: null,
      ownerId: owner.id,
    });
    const task = await tasks.create({
      projectId: project.id,
      title: 'T',
      description: null,
      reporterId: owner.id,
      assigneeId: null,
      dueDate: null,
    });

    const first = await comments.create({
      taskId: task.id,
      authorId: owner.id,
      body: 'first',
    });
    const second = await comments.create({
      taskId: task.id,
      authorId: owner.id,
      body: 'second',
    });
    const list = await comments.findByTask(task.id, page);
    expect(list.items.map((c) => c.id)).toEqual([first.id, second.id]);

    const size = 5_000_000_000;
    const file = await attachments.create({
      taskId: task.id,
      uploadedById: owner.id,
      fileName: 'scan.e57',
      contentType: 'application/octet-stream',
      sizeBytes: size,
      storageKey: `k/${task.id}`,
    });
    expect((await attachments.findById(file.id))?.sizeBytes).toBe(size);

    await tasks.delete(task.id);
    expect(await comments.findById(first.id)).toBeNull();
    expect(await attachments.findById(file.id)).toBeNull();
  });
});
