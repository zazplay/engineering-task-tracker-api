import { EntitySchema } from 'typeorm';
import {
  auditableColumns,
  notBlank,
} from '../../../common/database/schema/columns.js';
import { User } from '../entities/user.entity.js';

export const UserSchema = new EntitySchema<User>({
  name: 'User',
  target: User,
  tableName: 'users',
  columns: {
    ...auditableColumns('users'),
    email: { type: 'varchar', length: 254 },
    fullName: { name: 'full_name', type: 'varchar', length: 100 },
    passwordHash: {
      name: 'password_hash',
      type: 'varchar',
      length: 255,
      select: false,
    },
    deactivatedAt: {
      name: 'deactivated_at',
      type: 'timestamptz',
      nullable: true,
    },
  },
  // Lower-case check + plain unique = case-insensitive uniqueness.
  uniques: [{ name: 'uq_users_email', columns: ['email'] }],
  checks: [
    {
      name: 'ck_users_email_lowercase',
      expression: `"email" = lower("email")`,
    },
    {
      name: 'ck_users_email_format',
      expression: `"email" ~ '^[^@\\s]+@[^@\\s]+$'`,
    },
    { name: 'ck_users_full_name_not_blank', expression: notBlank('full_name') },
  ],
});
