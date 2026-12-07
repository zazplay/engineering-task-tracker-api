import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { paginate } from '../../../common/database/paginate.js';
import { rethrowConstraintError } from '../../../common/database/pg-errors.js';
import {
  BusinessRuleError,
  NotFoundError,
} from '../../../common/errors/domain-errors.js';
import type { Page, PageRequest } from '../../../common/pagination/page.js';
import { Task } from '../entities/task.entity.js';
import { CLOSED_TASK_STATUSES } from '../enums/task-status.enum.js';
import type {
  CreateTaskData,
  ITasksRepository,
  TaskFilter,
  TaskSort,
  UpdateTaskData,
} from '../interfaces/tasks-repository.interface.js';
import { TaskSchema } from './task.schema.js';

const constraintErrors = {
  fk_tasks_project_id: () =>
    new NotFoundError('PROJECT_NOT_FOUND', 'Project not found'),
  fk_tasks_reporter_id: () =>
    new NotFoundError('USER_NOT_FOUND', 'Reporter not found'),
  fk_tasks_assignee_membership: () =>
    new BusinessRuleError(
      'ASSIGNEE_NOT_MEMBER',
      'The assignee must be a member of the project',
    ),
};

@Injectable()
export class TypeOrmTasksRepository implements ITasksRepository {
  constructor(
    @InjectRepository(TaskSchema) private readonly tasks: Repository<Task>,
  ) {}

  findById(id: string): Promise<Task | null> {
    return this.tasks.findOneBy({ id });
  }

  find(
    filter: TaskFilter,
    page: PageRequest,
    sort: TaskSort = { field: 'createdAt', direction: 'desc' },
  ): Promise<Page<Task>> {
    const query = this.tasks.createQueryBuilder('task');
    if (filter.projectId) {
      query.andWhere('task.projectId = :projectId', {
        projectId: filter.projectId,
      });
    }
    if (filter.assigneeId === null) {
      query.andWhere('task.assigneeId IS NULL');
    } else if (filter.assigneeId) {
      query.andWhere('task.assigneeId = :assigneeId', {
        assigneeId: filter.assigneeId,
      });
    }
    if (filter.statuses?.length) {
      query.andWhere('task.status IN (:...statuses)', {
        statuses: filter.statuses,
      });
    }
    if (filter.overdue) {
      query
        .andWhere('task.dueDate < now()')
        .andWhere('task.status NOT IN (:...closed)', {
          closed: CLOSED_TASK_STATUSES,
        });
    }
    const direction = sort.direction === 'asc' ? 'ASC' : 'DESC';
    query
      .orderBy(`task.${sort.field}`, direction, 'NULLS LAST')
      .addOrderBy('task.id', direction);
    return paginate(query, page);
  }

  async create(data: CreateTaskData): Promise<Task> {
    try {
      return await this.tasks.save(this.tasks.create(data));
    } catch (error) {
      rethrowConstraintError(error, constraintErrors);
    }
  }

  async update(id: string, data: UpdateTaskData): Promise<Task | null> {
    try {
      const result = await this.tasks.update({ id }, data);
      return result.affected ? this.findById(id) : null;
    } catch (error) {
      rethrowConstraintError(error, constraintErrors);
    }
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.tasks.delete({ id });
    return Boolean(result.affected);
  }
}
