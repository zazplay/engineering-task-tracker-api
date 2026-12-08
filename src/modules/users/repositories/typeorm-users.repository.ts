import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';
import { rethrowConstraintError } from '../../../common/database/pg-errors.js';
import { ConflictError } from '../../../common/errors/domain-errors.js';
import { User } from '../entities/user.entity.js';
import type {
  CreateUserData,
  IUsersRepository,
  UpdateUserData,
} from '../interfaces/users-repository.interface.js';
import { UserSchema } from './user.schema.js';

@Injectable()
export class TypeOrmUsersRepository implements IUsersRepository {
  constructor(
    @InjectRepository(UserSchema) private readonly users: Repository<User>,
  ) {}

  findById(id: string): Promise<User | null> {
    return this.users.findOneBy({ id });
  }

  findByIds(ids: readonly string[]): Promise<User[]> {
    const unique = [...new Set(ids)];
    if (unique.length === 0) return Promise.resolve([]);
    return this.users.findBy({ id: In(unique) });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.users.findOneBy({ email: email.toLowerCase() });
  }

  async create(data: CreateUserData): Promise<User> {
    try {
      return await this.users.save(
        this.users.create({ ...data, email: data.email.toLowerCase() }),
      );
    } catch (error) {
      rethrowConstraintError(error, {
        uq_users_email: () =>
          new ConflictError('EMAIL_TAKEN', 'Email is already registered'),
      });
    }
  }

  async update(id: string, data: UpdateUserData): Promise<User | null> {
    const result = await this.users.update({ id }, data);
    return result.affected ? this.findById(id) : null;
  }

  async deactivate(id: string): Promise<boolean> {
    const result = await this.users.update(
      { id, deactivatedAt: IsNull() },
      { deactivatedAt: () => 'now()' },
    );
    return Boolean(result.affected);
  }
}
