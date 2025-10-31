import { Test, TestingModule } from '@nestjs/testing';
import { Knex } from 'knex';
import { KnexUserRepository } from './knex-user.repository';
import { KNEX_CONNECTION } from '../database/knex/knex.module';
import { User, UserStatus } from '../../domain/entities/user.entity';

describe('KnexUserRepository', () => {
  let repository: KnexUserRepository;
  let knex: jest.Mocked<Knex>;

  const mockUserData = {
    id: 1,
    nome: 'Test User',
    email: 'test@example.com',
    rua: 'Test Street',
    numero: '123',
    bairro: 'Test District',
    complemento: null,
    cidade: 'Test City',
    estado: 'TS',
    cep: '12345678',
    status: UserStatus.ATIVO,
    is_deleted: false,
    created: new Date(),
    updated: new Date(),
    deleted: null,
  };

  beforeEach(async () => {
    const mockQueryBuilder: any = {
      insert: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      orWhere: jest.fn().mockReturnThis(),
      first: jest.fn(),
      returning: jest.fn(),
      update: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      offset: jest.fn().mockReturnThis(),
      count: jest.fn().mockReturnThis(),
    };

    const mockKnex: any = jest.fn(() => mockQueryBuilder);
    mockKnex.fn = {
      now: jest.fn(() => 'NOW()'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        KnexUserRepository,
        {
          provide: KNEX_CONNECTION,
          useValue: mockKnex,
        },
      ],
    }).compile();

    repository = module.get<KnexUserRepository>(KnexUserRepository);
    knex = module.get(KNEX_CONNECTION);
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('create', () => {
    it('should create a user', async () => {
      const user = new User({
        nome: 'Test User',
        email: 'test@example.com',
        rua: 'Test Street',
        numero: '123',
        bairro: 'Test District',
        cidade: 'Test City',
        estado: 'TS',
        cep: '12345678',
      });

      const queryBuilder: any = knex('users');
      queryBuilder.returning.mockResolvedValue([mockUserData]);

      const result = await repository.create(user);

      expect(knex).toHaveBeenCalledWith('users');
      expect(queryBuilder.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          nome: user.nome,
          email: user.email,
          is_deleted: false,
        }),
      );
      expect(queryBuilder.returning).toHaveBeenCalledWith('*');
      expect(result).toBeInstanceOf(User);
      expect(result.nome).toBe('Test User');
    });
  });

  describe('findAll', () => {
    it('should return all non-deleted users', async () => {
      const queryBuilder: any = knex('users');
      queryBuilder.offset.mockResolvedValue([mockUserData]);

      const result = await repository.findAll();

      expect(queryBuilder.where).toHaveBeenCalledWith('is_deleted', false);
      expect(result).toHaveLength(1);
      expect(result[0]).toBeInstanceOf(User);
    });

    it('should filter by status', async () => {
      const queryBuilder: any = knex('users');
      queryBuilder.offset.mockResolvedValue([mockUserData]);

      await repository.findAll({ status: UserStatus.ATIVO });

      expect(queryBuilder.where).toHaveBeenCalledWith('status', UserStatus.ATIVO);
    });

    it('should search by name or email', async () => {
      const queryBuilder: any = knex('users');
      queryBuilder.offset.mockResolvedValue([mockUserData]);

      await repository.findAll({ search: 'test' });

      expect(queryBuilder.where).toHaveBeenCalled();
    });

    it('should apply pagination', async () => {
      const queryBuilder: any = knex('users');
      queryBuilder.offset.mockResolvedValue([mockUserData]);

      await repository.findAll({ page: 2, limit: 20 });

      expect(queryBuilder.limit).toHaveBeenCalledWith(20);
      expect(queryBuilder.offset).toHaveBeenCalledWith(20);
    });

    it('should use default pagination', async () => {
      const queryBuilder: any = knex('users');
      queryBuilder.offset.mockResolvedValue([mockUserData]);

      await repository.findAll();

      expect(queryBuilder.limit).toHaveBeenCalledWith(10);
      expect(queryBuilder.offset).toHaveBeenCalledWith(0);
    });
  });

  describe('findById', () => {
    it('should return user by id', async () => {
      const queryBuilder: any = knex('users');
      queryBuilder.first.mockResolvedValue(mockUserData);

      const result = await repository.findById(1);

      expect(queryBuilder.where).toHaveBeenCalledWith('id', 1);
      expect(result).toBeInstanceOf(User);
      expect(result?.id).toBe(1);
    });

    it('should return null if user not found', async () => {
      const queryBuilder: any = knex('users');
      queryBuilder.first.mockResolvedValue(null);

      const result = await repository.findById(999);

      expect(result).toBeNull();
    });
  });

  describe('findByEmail', () => {
    it('should return user by email', async () => {
      const queryBuilder: any = knex('users');
      queryBuilder.first.mockResolvedValue(mockUserData);

      const result = await repository.findByEmail('test@example.com');

      expect(queryBuilder.where).toHaveBeenCalledWith('email', 'test@example.com');
      expect(queryBuilder.where).toHaveBeenCalledWith('is_deleted', false);
      expect(result).toBeInstanceOf(User);
    });

    it('should return null if user not found', async () => {
      const queryBuilder: any = knex('users');
      queryBuilder.first.mockResolvedValue(null);

      const result = await repository.findByEmail('notfound@example.com');

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update user', async () => {
      const updateData = { nome: 'Updated User' };
      const updatedUserData = { ...mockUserData, nome: 'Updated User' };
      const queryBuilder: any = knex('users');
      queryBuilder.returning.mockResolvedValue([updatedUserData]);

      const result = await repository.update(1, updateData);

      expect(queryBuilder.where).toHaveBeenCalledWith('id', 1);
      expect(queryBuilder.where).toHaveBeenCalledWith('is_deleted', false);
      expect(queryBuilder.update).toHaveBeenCalledWith(
        expect.objectContaining({ nome: 'Updated User' }),
      );
      expect(result).toBeInstanceOf(User);
      expect(result?.nome).toBe('Updated User');
    });

    it('should return null if user not found', async () => {
      const queryBuilder: any = knex('users');
      queryBuilder.returning.mockResolvedValue([]);

      const result = await repository.update(999, { nome: 'Updated' });

      expect(result).toBeNull();
    });

    it('should only update provided fields', async () => {
      const updateData = { nome: 'Updated User', email: 'new@example.com' };
      const queryBuilder: any = knex('users');
      queryBuilder.returning.mockResolvedValue([mockUserData]);

      await repository.update(1, updateData);

      expect(queryBuilder.update).toHaveBeenCalledWith(
        expect.objectContaining({
          nome: 'Updated User',
          email: 'new@example.com',
        }),
      );
    });
  });

  describe('softDelete', () => {
    it('should soft delete user', async () => {
      const queryBuilder: any = knex('users');
      queryBuilder.update.mockResolvedValue(1);

      const result = await repository.softDelete(1);

      expect(queryBuilder.where).toHaveBeenCalledWith('id', 1);
      expect(queryBuilder.where).toHaveBeenCalledWith('is_deleted', false);
      expect(queryBuilder.update).toHaveBeenCalledWith(
        expect.objectContaining({
          is_deleted: true,
        }),
      );
      expect(result).toBe(true);
    });

    it('should return false if user not found', async () => {
      const queryBuilder: any = knex('users');
      queryBuilder.update.mockResolvedValue(0);

      const result = await repository.softDelete(999);

      expect(result).toBe(false);
    });
  });

  describe('count', () => {
    it('should count users', async () => {
      const queryBuilder: any = knex('users');
      queryBuilder.first.mockResolvedValue({ count: '10' });

      const result = await repository.count();

      expect(queryBuilder.where).toHaveBeenCalledWith('is_deleted', false);
      expect(result).toBe(10);
    });

    it('should count with filters', async () => {
      const queryBuilder: any = knex('users');
      queryBuilder.first.mockResolvedValue({ count: '5' });

      const result = await repository.count({ status: UserStatus.ATIVO });

      expect(queryBuilder.where).toHaveBeenCalledWith('status', UserStatus.ATIVO);
      expect(result).toBe(5);
    });

    it('should return 0 if no result', async () => {
      const queryBuilder: any = knex('users');
      queryBuilder.first.mockResolvedValue(null);

      const result = await repository.count();

      expect(result).toBe(0);
    });
  });
});
