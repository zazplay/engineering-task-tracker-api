import { Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, IsNull, Repository } from 'typeorm';
import { paginate } from '../../../common/database/paginate.js';
import { rethrowConstraintError } from '../../../common/database/pg-errors.js';
import {
  BusinessRuleError,
  NotFoundError,
} from '../../../common/errors/domain-errors.js';
import type { Page, PageRequest } from '../../../common/pagination/page.js';
import { Project } from '../entities/project.entity.js';
import { ProjectRole } from '../enums/project-role.enum.js';
import type {
  CreateProjectData,
  IProjectsRepository,
  ProjectFilter,
  UpdateProjectData,
} from '../interfaces/projects-repository.interface.js';
import { ProjectMemberSchema } from './project-member.schema.js';
import { ProjectSchema } from './project.schema.js';

@Injectable()
export class TypeOrmProjectsRepository implements IProjectsRepository {
  constructor(
    @InjectRepository(ProjectSchema)
    private readonly projects: Repository<Project>,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  findById(id: string): Promise<Project | null> {
    return this.projects.findOneBy({ id });
  }

  find(filter: ProjectFilter, page: PageRequest): Promise<Page<Project>> {
    const query = this.projects
      .createQueryBuilder('project')
      .innerJoin(
        ProjectMemberSchema.options.name,
        'member',
        'member.projectId = project.id AND member.userId = :memberId',
        { memberId: filter.memberId },
      )
      .orderBy('project.createdAt', 'DESC')
      .addOrderBy('project.id', 'DESC');
    if (!filter.includeArchived) {
      query.andWhere('project.archivedAt IS NULL');
    }
    return paginate(query, page);
  }

  async create(data: CreateProjectData): Promise<Project> {
    try {
      // fk_projects_owner_membership is deferred: checked at commit.
      return await this.dataSource.transaction(async (manager) => {
        const project = await manager
          .getRepository(ProjectSchema)
          .save(manager.getRepository(ProjectSchema).create(data));
        await manager.getRepository(ProjectMemberSchema).insert({
          projectId: project.id,
          userId: data.ownerId,
          role: ProjectRole.Manager,
        });
        return project;
      });
    } catch (error) {
      rethrowConstraintError(error, {
        fk_projects_owner_id: () =>
          new NotFoundError('USER_NOT_FOUND', 'Owner not found'),
      });
    }
  }

  async update(id: string, data: UpdateProjectData): Promise<Project | null> {
    const result = await this.projects.update({ id }, data);
    return result.affected ? this.findById(id) : null;
  }

  async transferOwnership(
    id: string,
    newOwnerId: string,
  ): Promise<Project | null> {
    try {
      const transferred = await this.dataSource.transaction(async (manager) => {
        const result = await manager
          .getRepository(ProjectSchema)
          .update({ id }, { ownerId: newOwnerId });
        if (!result.affected) return false;
        // The owner always manages the project.
        await manager
          .getRepository(ProjectMemberSchema)
          .update(
            { projectId: id, userId: newOwnerId },
            { role: ProjectRole.Manager },
          );
        return true;
      });
      return transferred ? this.findById(id) : null;
    } catch (error) {
      // An unknown user fails the immediate owner FK before the deferred one.
      const notMember = () =>
        new BusinessRuleError(
          'NEW_OWNER_NOT_MEMBER',
          'The new owner must be a member of the project',
        );
      rethrowConstraintError(error, {
        fk_projects_owner_id: notMember,
        fk_projects_owner_membership: notMember,
      });
    }
  }

  async archive(id: string): Promise<boolean> {
    const result = await this.projects.update(
      { id, archivedAt: IsNull() },
      { archivedAt: () => 'now()' },
    );
    return Boolean(result.affected);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.projects.delete({ id });
    return Boolean(result.affected);
  }
}
