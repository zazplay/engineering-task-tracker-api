import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PROJECT_MEMBERS_REPOSITORY } from './interfaces/project-members-repository.interface.js';
import { PROJECTS_REPOSITORY } from './interfaces/projects-repository.interface.js';
import { ProjectMemberSchema } from './repositories/project-member.schema.js';
import { ProjectSchema } from './repositories/project.schema.js';
import { TypeOrmProjectMembersRepository } from './repositories/typeorm-project-members.repository.js';
import { TypeOrmProjectsRepository } from './repositories/typeorm-projects.repository.js';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectSchema, ProjectMemberSchema])],
  providers: [
    { provide: PROJECTS_REPOSITORY, useClass: TypeOrmProjectsRepository },
    {
      provide: PROJECT_MEMBERS_REPOSITORY,
      useClass: TypeOrmProjectMembersRepository,
    },
  ],
  exports: [PROJECTS_REPOSITORY, PROJECT_MEMBERS_REPOSITORY],
})
export class ProjectsModule {}
