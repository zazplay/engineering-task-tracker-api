import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PROJECT_MEMBERS_REPOSITORY } from './interfaces/project-members-repository.interface.js';
import { PROJECT_MEMBERS_SERVICE } from './interfaces/project-members-service.interface.js';
import { PROJECTS_REPOSITORY } from './interfaces/projects-repository.interface.js';
import { PROJECTS_SERVICE } from './interfaces/projects-service.interface.js';
import { ProjectMembersController } from './project-members.controller.js';
import { ProjectsController } from './projects.controller.js';
import { ProjectMemberSchema } from './repositories/project-member.schema.js';
import { ProjectSchema } from './repositories/project.schema.js';
import { TypeOrmProjectMembersRepository } from './repositories/typeorm-project-members.repository.js';
import { TypeOrmProjectsRepository } from './repositories/typeorm-projects.repository.js';
import { NotImplementedProjectMembersService } from './services/not-implemented-project-members.service.js';
import { NotImplementedProjectsService } from './services/not-implemented-projects.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectSchema, ProjectMemberSchema])],
  controllers: [ProjectsController, ProjectMembersController],
  providers: [
    { provide: PROJECTS_SERVICE, useClass: NotImplementedProjectsService },
    {
      provide: PROJECT_MEMBERS_SERVICE,
      useClass: NotImplementedProjectMembersService,
    },
    { provide: PROJECTS_REPOSITORY, useClass: TypeOrmProjectsRepository },
    {
      provide: PROJECT_MEMBERS_REPOSITORY,
      useClass: TypeOrmProjectMembersRepository,
    },
  ],
  exports: [PROJECTS_REPOSITORY, PROJECT_MEMBERS_REPOSITORY],
})
export class ProjectsModule {}
