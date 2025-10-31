import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { CreateUserUseCase } from '../../application/use-cases/create-user.use-case';
import { FindAllUsersUseCase } from '../../application/use-cases/find-all-users.use-case';
import { FindUserUseCase } from '../../application/use-cases/find-user.use-case';
import { UpdateUserUseCase } from '../../application/use-cases/update-user.use-case';
import { DeleteUserUseCase } from '../../application/use-cases/delete-user.use-case';
import { CreateUserDto } from '../../application/dto/create-user.dto';
import { UpdateUserDto } from '../../application/dto/update-user.dto';
import { User, UserStatus } from '../../domain/entities/user.entity';
import { FindAllOptions } from '../../domain/repositories/user.repository.interface';

describe('UsersController', () => {
  let controller: UsersController;
  let createUserUseCase: jest.Mocked<CreateUserUseCase>;
  let findAllUsersUseCase: jest.Mocked<FindAllUsersUseCase>;
  let findUserUseCase: jest.Mocked<FindUserUseCase>;
  let updateUserUseCase: jest.Mocked<UpdateUserUseCase>;
  let deleteUserUseCase: jest.Mocked<DeleteUserUseCase>;

  const mockUser = new User({
    id: 1,
    nome: 'Test User',
    email: 'test@example.com',
    rua: 'Test Street',
    numero: '123',
    bairro: 'Test District',
    cidade: 'Test City',
    estado: 'TS',
    cep: '12345678',
  });

  beforeEach(async () => {
    const mockCreateUserUseCase = {
      execute: jest.fn(),
    };

    const mockFindAllUsersUseCase = {
      execute: jest.fn(),
    };

    const mockFindUserUseCase = {
      execute: jest.fn(),
    };

    const mockUpdateUserUseCase = {
      execute: jest.fn(),
    };

    const mockDeleteUserUseCase = {
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: CreateUserUseCase,
          useValue: mockCreateUserUseCase,
        },
        {
          provide: FindAllUsersUseCase,
          useValue: mockFindAllUsersUseCase,
        },
        {
          provide: FindUserUseCase,
          useValue: mockFindUserUseCase,
        },
        {
          provide: UpdateUserUseCase,
          useValue: mockUpdateUserUseCase,
        },
        {
          provide: DeleteUserUseCase,
          useValue: mockDeleteUserUseCase,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    createUserUseCase = module.get(CreateUserUseCase);
    findAllUsersUseCase = module.get(FindAllUsersUseCase);
    findUserUseCase = module.get(FindUserUseCase);
    updateUserUseCase = module.get(UpdateUserUseCase);
    deleteUserUseCase = module.get(DeleteUserUseCase);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a user', async () => {
      const createUserDto: CreateUserDto = {
        nome: 'Test User',
        email: 'test@example.com',
        rua: 'Test Street',
        numero: '123',
        bairro: 'Test District',
        cidade: 'Test City',
        estado: 'TS',
        cep: '12345678',
      };

      createUserUseCase.execute.mockResolvedValue(mockUser);

      const result = await controller.create(createUserDto);

      expect(createUserUseCase.execute).toHaveBeenCalledWith(createUserDto);
      expect(result).toEqual(mockUser);
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      const users = [mockUser];
      const response = { data: users, total: 1 };

      findAllUsersUseCase.execute.mockResolvedValue(response);

      const result = await controller.findAll();

      expect(findAllUsersUseCase.execute).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(response);
    });

    it('should return users with options', async () => {
      const options: FindAllOptions = {
        page: 1,
        limit: 10,
        status: UserStatus.ATIVO,
      };
      const users = [mockUser];
      const response = { data: users, total: 1 };

      findAllUsersUseCase.execute.mockResolvedValue(response);

      const result = await controller.findAll(options);

      expect(findAllUsersUseCase.execute).toHaveBeenCalledWith(options);
      expect(result).toEqual(response);
    });
  });

  describe('findOne', () => {
    it('should return a user by id', async () => {
      findUserUseCase.execute.mockResolvedValue(mockUser);

      const result = await controller.findOne(1);

      expect(findUserUseCase.execute).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockUser);
    });
  });

  describe('update', () => {
    it('should update a user', async () => {
      const updateUserDto: UpdateUserDto = {
        nome: 'Updated User',
      };
      const updatedUser = new User({ ...mockUser, nome: 'Updated User' });

      updateUserUseCase.execute.mockResolvedValue(updatedUser);

      const result = await controller.update({ id: 1, data: updateUserDto });

      expect(updateUserUseCase.execute).toHaveBeenCalledWith(1, updateUserDto);
      expect(result).toEqual(updatedUser);
    });
  });

  describe('delete', () => {
    it('should delete a user', async () => {
      deleteUserUseCase.execute.mockResolvedValue(undefined);

      const result = await controller.delete(1);

      expect(deleteUserUseCase.execute).toHaveBeenCalledWith(1);
      expect(result).toEqual({
        success: true,
        message: 'Usuário deletado com sucesso',
      });
    });
  });

  describe('exists', () => {
    it('should return exists true if user exists', async () => {
      findUserUseCase.execute.mockResolvedValue(mockUser);

      const result = await controller.exists(1);

      expect(findUserUseCase.execute).toHaveBeenCalledWith(1);
      expect(result).toEqual({ exists: true, user: mockUser });
    });

    it('should return exists false if user does not exist', async () => {
      findUserUseCase.execute.mockRejectedValue(new Error('User not found'));

      const result = await controller.exists(1);

      expect(findUserUseCase.execute).toHaveBeenCalledWith(1);
      expect(result).toEqual({ exists: false });
    });
  });
});
