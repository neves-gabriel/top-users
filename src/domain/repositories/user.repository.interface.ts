import { User } from '../entities/user.entity';

export interface FindAllOptions {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}

export interface IUserRepository {
  create(user: User): Promise<User>;
  findAll(options?: FindAllOptions): Promise<User[]>;
  findById(id: number): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  update(id: number, user: Partial<User>): Promise<User | null>;
  softDelete(id: number): Promise<boolean>;
  count(options?: FindAllOptions): Promise<number>;
}

export const IUserRepository = Symbol('IUserRepository');
