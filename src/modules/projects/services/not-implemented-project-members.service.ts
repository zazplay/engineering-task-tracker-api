import { Injectable } from '@nestjs/common';
import { notImplemented } from '../../../common/http/not-implemented.js';
import type { Page } from '../../../common/pagination/page.js';
import type { ProjectMemberDto } from '../dto/project-member.dto.js';
import type { IProjectMembersService } from '../interfaces/project-members-service.interface.js';

@Injectable()
export class NotImplementedProjectMembersService implements IProjectMembersService {
  list(): Promise<Page<ProjectMemberDto>> {
    return notImplemented();
  }

  add(): Promise<ProjectMemberDto> {
    return notImplemented();
  }

  updateRole(): Promise<ProjectMemberDto> {
    return notImplemented();
  }

  remove(): Promise<void> {
    return notImplemented();
  }
}
