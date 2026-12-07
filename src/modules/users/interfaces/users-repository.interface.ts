import type { User } from '../entities/user.entity.js';

export const USERS_REPOSITORY = Symbol('USERS_REPOSITORY');

export interface CreateUserData {
  email: string;
  fullName: string;
  passwordHash: string;
}

export interface UpdateUserData {
  fullName?: string;
  passwordHash?: string;
}

export interface IUsersRepository {
  findById(id: string): Promise<User | null>;
  /**
   * One query for many users, e.g. the authors on a page of tasks.
   * Unknown ids are skipped; order is not guaranteed.
   */
  findByIds(ids: readonly string[]): Promise<User[]>;
  /** Case-insensitive. */
  findByEmail(email: string): Promise<User | null>;
  /** @throws ConflictError EMAIL_TAKEN */
  create(data: CreateUserData): Promise<User>;
  update(id: string, data: UpdateUserData): Promise<User | null>;
  /** Returns false if the user doesn't exist or is already deactivated. */
  deactivate(id: string): Promise<boolean>;
}
