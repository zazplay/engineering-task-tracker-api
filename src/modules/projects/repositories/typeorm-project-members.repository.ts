import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { paginate } from '../../../common/database/paginate.js';
import { rethrowConstraintError } from '../../../common/database/pg-errors.js';
import {
  BusinessRuleError,
  ConflictError,
  NotFoundError,
} from '../../../common/errors/domain-errors.js';
import type { Page, PageRequest } from '../../../common/pagination/page.js';
import { ProjectMember } from '../entities/project-member.entity.js';
import type { ProjectRole } from '../enums/project-role.enum.js';
import type { IProjectMembersRepository } from '../interfaces/project-members-repository.interface.js';
import { ProjectMemberSchema } from './project-member.schema.js';

@Injectable()
export class TypeOrmProjectMembersRepository implements IProjectMembersRepository {
  constructor(
    @InjectRepository(ProjectMemberSchema)
    private readonly members: Repository<ProjectMember>,
  ) {}

  find(projectId: string, userId: string): Promise<ProjectMember | null> {
    return this.members.findOneBy({ projectId, userId });
  }

  findByProject(
    projectId: string,
    page: PageRequest,
  ): Promise<Page<ProjectMember>> {
    const query = this.members
      .createQueryBuilder('member')
      .where('member.projectId = :projectId', { projectId })
      .orderBy('member.joinedAt', 'ASC')
      .addOrderBy('member.userId', 'ASC');
    return paginate(query, page);
  }

  async add(
    projectId: string,
    userId: string,
    role: ProjectRole,
  ): Promise<ProjectMember> {
    try {
      await this.members.insert({ projectId, userId, role });
    } catch (error) {
      rethrowConstraintError(error, {
        pk_project_members: () =>
          new ConflictError('ALREADY_MEMBER', 'User is already a member'),
        fk_project_members_project_id: () =>
          new NotFoundError('PROJECT_NOT_FOUND', 'Project not found'),
        fk_project_members_user_id: () =>
          new NotFoundError('USER_NOT_FOUND', 'User not found'),
      });
    }
    return (await this.find(projectId, userId))!;
  }

  async updateRole(
    projectId: string,
    userId: string,
    role: ProjectRole,
  ): Promise<ProjectMember | null> {
    const result = await this.members.update({ projectId, userId }, { role });
    return result.affected ? this.find(projectId, userId) : null;
  }

  async remove(projectId: string, userId: string): Promise<boolean> {
    try {
      const result = await this.members.delete({ projectId, userId });
      return Boolean(result.affected);
    } catch (error) {
      rethrowConstraintError(error, {
        fk_projects_owner_membership: () =>
          new BusinessRuleError(
            'OWNER_CANNOT_LEAVE',
            'Transfer ownership before removing the owner',
          ),
      });
    }
  }
}
