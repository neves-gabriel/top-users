import { Injectable, Inject } from '@nestjs/common';
import { Knex } from 'knex';
import { User, UserStatus } from '../../domain/entities/user.entity';
import { IUserRepository, FindAllOptions } from '../../domain/repositories/user.repository.interface';
import { KNEX_CONNECTION } from '../database/knex/knex.module';

@Injectable()
export class KnexUserRepository implements IUserRepository {
  private readonly tableName = 'users';

  constructor(
    @Inject(KNEX_CONNECTION)
    private readonly knex: Knex,
  ) {}

  async create(user: User): Promise<User> {
    const [created] = await this.knex(this.tableName)
      .insert({
        nome: user.nome,
        email: user.email,
        rua: user.rua,
        numero: user.numero,
        bairro: user.bairro,
        complemento: user.complemento,
        cidade: user.cidade,
        estado: user.estado,
        cep: user.cep,
        status: user.status || UserStatus.ATIVO,
        is_deleted: false,
      })
      .returning('*');

    return this.mapToEntity(created);
  }

  async findAll(options?: FindAllOptions): Promise<User[]> {
    let query = this.knex(this.tableName).where('is_deleted', false);

    if (options?.status) {
      query = query.where('status', options.status);
    }

    if (options?.search) {
      query = query.where((builder) => {
        builder
          .where('nome', 'ilike', `%${options.search}%`)
          .orWhere('email', 'ilike', `%${options.search}%`);
      });
    }

    // Pagination
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const offset = (page - 1) * limit;

    const rows = await query
      .orderBy('created', 'desc')
      .limit(limit)
      .offset(offset);

    return rows.map(this.mapToEntity);
  }

  async findById(id: number): Promise<User | null> {
    const row = await this.knex(this.tableName)
      .where('id', id)
      .first();

    return row ? this.mapToEntity(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.knex(this.tableName)
      .where('email', email)
      .where('is_deleted', false)
      .first();

    return row ? this.mapToEntity(row) : null;
  }

  async update(id: number, userData: Partial<User>): Promise<User | null> {
    const updateData: any = {};

    // Only include fields that are provided
    if (userData.nome !== undefined) updateData.nome = userData.nome;
    if (userData.email !== undefined) updateData.email = userData.email;
    if (userData.rua !== undefined) updateData.rua = userData.rua;
    if (userData.numero !== undefined) updateData.numero = userData.numero;
    if (userData.bairro !== undefined) updateData.bairro = userData.bairro;
    if (userData.complemento !== undefined) updateData.complemento = userData.complemento;
    if (userData.cidade !== undefined) updateData.cidade = userData.cidade;
    if (userData.estado !== undefined) updateData.estado = userData.estado;
    if (userData.cep !== undefined) updateData.cep = userData.cep;
    if (userData.status !== undefined) updateData.status = userData.status;

    const [updated] = await this.knex(this.tableName)
      .where('id', id)
      .where('is_deleted', false)
      .update(updateData)
      .returning('*');

    return updated ? this.mapToEntity(updated) : null;
  }

  async softDelete(id: number): Promise<boolean> {
    const result = await this.knex(this.tableName)
      .where('id', id)
      .where('is_deleted', false)
      .update({
        is_deleted: true,
        deleted: this.knex.fn.now(),
      });

    return result > 0;
  }

  async count(options?: FindAllOptions): Promise<number> {
    let query = this.knex(this.tableName).where('is_deleted', false);

    // Filter by status
    if (options?.status) {
      query = query.where('status', options.status);
    }

    // Search by name or email
    if (options?.search) {
      query = query.where((builder) => {
        builder
          .where('nome', 'ilike', `%${options.search}%`)
          .orWhere('email', 'ilike', `%${options.search}%`);
      });
    }

    const result = await query.count('* as count').first();
    return parseInt(result?.count as string, 10) || 0;
  }

  private mapToEntity(row: any): User {
    return new User({
      id: row.id,
      nome: row.nome,
      email: row.email,
      rua: row.rua,
      numero: row.numero,
      bairro: row.bairro,
      complemento: row.complemento,
      cidade: row.cidade,
      estado: row.estado,
      cep: row.cep,
      status: row.status as UserStatus,
      is_deleted: row.is_deleted,
      created: row.created,
      updated: row.updated,
      deleted: row.deleted,
    });
  }
}
