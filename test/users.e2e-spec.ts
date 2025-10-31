import { Test, TestingModule } from '@nestjs/testing';
import { INestMicroservice, ValidationPipe } from '@nestjs/common';
import { Transport, ClientProxy, ClientsModule } from '@nestjs/microservices';
import { AppModule } from '../src/app.module';
import { firstValueFrom } from 'rxjs';
import { KNEX_CONNECTION } from '../src/infrastructure/database/knex/knex.module';
import { Knex } from 'knex';

describe('Users Microservice (e2e)', () => {
  let app: INestMicroservice;
  let client: ClientProxy;
  let createdUserId: number;
  let moduleFixture: TestingModule;

  beforeAll(async () => {
    moduleFixture = await Test.createTestingModule({
      imports: [
        AppModule,
        ClientsModule.register([
          {
            name: 'USERS_SERVICE',
            transport: Transport.TCP,
            options: {
              host: '127.0.0.1',
              port: 3334,
            },
          },
        ]),
      ],
    }).compile();

    app = moduleFixture.createNestMicroservice({
      transport: Transport.TCP,
      options: {
        host: '127.0.0.1',
        port: 3334,
      },
    });

    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );

    await app.listen();

    client = moduleFixture.get('USERS_SERVICE');
    await client.connect();
  });

  afterAll(async () => {
    await client.close();
    await app.close();

    // Close Knex connection pool to prevent Jest from hanging
    const knexConnection = moduleFixture.get<Knex>(KNEX_CONNECTION);
    await knexConnection.destroy();
  });

  describe('Create User', () => {
    it('should create a new user', async () => {
      const createUserDto = {
        nome: 'Test User E2E',
        email: 'teste2e@example.com',
        rua: 'Rua Teste',
        numero: '123',
        bairro: 'Bairro Teste',
        complemento: 'Apto 1',
        cidade: 'São Paulo',
        estado: 'SP',
        cep: '12345678',
      };

      const result = await firstValueFrom(
        client.send({ cmd: 'users.create' }, createUserDto),
      );

      expect(result).toHaveProperty('id');
      expect(result.nome).toBe(createUserDto.nome);
      expect(result.email).toBe(createUserDto.email);
      expect(result.status).toBe('ativo');
      expect(result.is_deleted).toBe(false);

      createdUserId = result.id;
    });

    it('should fail to create user with duplicate email', async () => {
      const createUserDto = {
        nome: 'Another User',
        email: 'teste2e@example.com', // Same email
        rua: 'Rua Teste',
        numero: '456',
        bairro: 'Bairro Teste',
        cidade: 'São Paulo',
        estado: 'SP',
        cep: '12345678',
      };

      try {
        await firstValueFrom(client.send({ cmd: 'users.create' }, createUserDto));
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should fail to create user with invalid data', async () => {
      const invalidDto = {
        nome: 'T', // Too short
        email: 'invalid-email', // Invalid email
      };

      try {
        await firstValueFrom(client.send({ cmd: 'users.create' }, invalidDto));
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('Find Users', () => {
    it('should find all users', async () => {
      const result = await firstValueFrom(
        client.send({ cmd: 'users.findAll' }, {}),
      );

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('total');
      expect(Array.isArray(result.data)).toBe(true);
      expect(result.total).toBeGreaterThan(0);
    });

    it('should find users with pagination', async () => {
      const result = await firstValueFrom(
        client.send({ cmd: 'users.findAll' }, { page: 1, limit: 5 }),
      );

      expect(result.data.length).toBeLessThanOrEqual(5);
    });

    it('should find users by search', async () => {
      const result = await firstValueFrom(
        client.send({ cmd: 'users.findAll' }, { search: 'Test User E2E' }),
      );

      expect(result.data.length).toBeGreaterThan(0);
      expect(result.data[0].nome).toContain('Test User E2E');
    });

    it('should find user by id', async () => {
      const result = await firstValueFrom(
        client.send({ cmd: 'users.findOne' }, createdUserId),
      );

      expect(result.id).toBe(createdUserId);
      expect(result.nome).toBe('Test User E2E');
    });

    it('should fail to find non-existent user', async () => {
      try {
        await firstValueFrom(client.send({ cmd: 'users.findOne' }, 999999));
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('Update User', () => {
    it('should update user', async () => {
      const updateDto = {
        nome: 'Updated User Name',
        cidade: 'Rio de Janeiro',
      };

      const result = await firstValueFrom(
        client.send(
          { cmd: 'users.update' },
          { id: createdUserId, data: updateDto },
        ),
      );

      expect(result.id).toBe(createdUserId);
      expect(result.nome).toBe('Updated User Name');
      expect(result.cidade).toBe('Rio de Janeiro');
    });

    it('should fail to update non-existent user', async () => {
      try {
        await firstValueFrom(
          client.send(
            { cmd: 'users.update' },
            { id: 999999, data: { nome: 'Test' } },
          ),
        );
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should fail to update user with duplicate email', async () => {
      // Create another user first with unique email
      const uniqueEmail = `another-${Date.now()}@example.com`;
      const anotherUser = await firstValueFrom(
        client.send(
          { cmd: 'users.create' },
          {
            nome: 'Another User',
            email: uniqueEmail,
            rua: 'Rua Teste',
            numero: '789',
            bairro: 'Bairro Teste',
            cidade: 'São Paulo',
            estado: 'SP',
            cep: '12345678',
          },
        ),
      );

      // Try to update with existing email (teste2e@example.com)
      try {
        await firstValueFrom(
          client.send(
            { cmd: 'users.update' },
            { id: anotherUser.id, data: { email: 'teste2e@example.com' } },
          ),
        );
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('Check User Exists', () => {
    it('should return true for existing user', async () => {
      const result = await firstValueFrom(
        client.send({ cmd: 'users.exists' }, createdUserId),
      );

      expect(result.exists).toBe(true);
      expect(result.user).toBeDefined();
    });

    it('should return false for non-existent user', async () => {
      const result = await firstValueFrom(
        client.send({ cmd: 'users.exists' }, 999999),
      );

      expect(result.exists).toBe(false);
    });
  });

  describe('Delete User', () => {
    it('should soft delete user', async () => {
      const result = await firstValueFrom(
        client.send({ cmd: 'users.delete' }, createdUserId),
      );

      expect(result.success).toBe(true);
    });

    it('should not find deleted user in list', async () => {
      const result = await firstValueFrom(
        client.send({ cmd: 'users.findAll' }, { search: 'Test User E2E' }),
      );

      expect(result.data.length).toBe(0);
    });

    it('should fail to delete already deleted user', async () => {
      try {
        await firstValueFrom(client.send({ cmd: 'users.delete' }, createdUserId));
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should fail to delete non-existent user', async () => {
      try {
        await firstValueFrom(client.send({ cmd: 'users.delete' }, 999999));
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });
});
