import { BaseEntity } from '../../../common/entities/base.entity.js';

export class User extends BaseEntity {
  email: string;
  fullName: string;
}
