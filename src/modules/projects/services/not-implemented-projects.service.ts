import { Injectable } from '@nestjs/common';
import { notImplemented } from '../../../common/http/not-implemented.js';
import type { PageDto } from '../../../common/http/page.dto.js';
import type { ProjectDto } from '../dto/project.dto.js';
import type { IProjectsService } from '../interfaces/projects-service.interface.js';

@Injectable()
export class NotImplementedProjectsService implements IProjectsService {
  list(): Promise<PageDto<ProjectDto>> {
    return notImplemented();
  }

  create(): Promise<ProjectDto> {
    return notImplemented();
  }

  get(): Promise<ProjectDto> {
    return notImplemented();
  }

  update(): Promise<ProjectDto> {
    return notImplemented();
  }

  archive(): Promise<ProjectDto> {
    return notImplemented();
  }

  transferOwnership(): Promise<ProjectDto> {
    return notImplemented();
  }

  delete(): Promise<void> {
    return notImplemented();
  }
}
