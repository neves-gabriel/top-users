import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { CreateUserUseCase } from './create-user.use-case';
import { IUserRepository } from '../../domain/repositories/user.repository.interface';
import { User, UserStatus } from '../../domain/entities/user.entity';
import { CreateUserDto } from '../dto/create-user.dto';

describe('CreateUserUseCase', () => {
  let useCase: CreateUserUseCase;
  let userRepository: jest.Mocked<IUserRepository>;

  beforeEach(async () => {
    const mockUserRepository: jest.Mocked<IUserRepository> = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      update: jest.fn(),
      softDelete: jest.fn(),
      count: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateUserUseCase,
        {
          provide: IUserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    useCase = module.get<CreateUserUseCase>(CreateUserUseCase);
    userRepository = module.get(IUserRepository);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  describe('execute', () => {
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

    it('should create a new user successfully', async () => {
      const expectedUser = new User({
        ...createUserDto,
        is_deleted: false,
      });

      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.create.mockResolvedValue(expectedUser);

      const result = await useCase.execute(createUserDto);

      expect(userRepository.findByEmail).toHaveBeenCalledWith(createUserDto.email);
      expect(userRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          nome: createUserDto.nome,
          email: createUserDto.email,
          is_deleted: false,
        }),
      );
      expect(result).toEqual(expectedUser);
    });

    it('should throw ConflictException if email already exists', async () => {
      const existingUser = new User({
        ...createUserDto,
        id: 1,
      });

      userRepository.findByEmail.mockResolvedValue(existingUser);

      await expect(useCase.execute(createUserDto)).rejects.toThrow(
        ConflictException,
      );
      await expect(useCase.execute(createUserDto)).rejects.toThrow(
        'Email já cadastrado',
      );

      expect(userRepository.findByEmail).toHaveBeenCalledWith(createUserDto.email);
      expect(userRepository.create).not.toHaveBeenCalled();
    });

    it('should set is_deleted to false when creating user', async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.create.mockImplementation(async (user) => user);

      await useCase.execute(createUserDto);

      expect(userRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          is_deleted: false,
        }),
      );
    });
  });
});
