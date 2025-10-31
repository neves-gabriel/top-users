import { Test, TestingModule } from '@nestjs/testing';
import { FindAllUsersUseCase } from './find-all-users.use-case';
import { IUserRepository, FindAllOptions } from '../../domain/repositories/user.repository.interface';
import { User, UserStatus } from '../../domain/entities/user.entity';

describe('FindAllUsersUseCase', () => {
  let useCase: FindAllUsersUseCase;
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
        FindAllUsersUseCase,
        {
          provide: IUserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    useCase = module.get<FindAllUsersUseCase>(FindAllUsersUseCase);
    userRepository = module.get(IUserRepository);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  describe('execute', () => {
    it('should return users and total count', async () => {
      const users = [
        new User({
          id: 1,
          nome: 'User 1',
          email: 'user1@example.com',
          rua: 'Street 1',
          numero: '1',
          bairro: 'District 1',
          cidade: 'City 1',
          estado: 'ST',
          cep: '12345678',
        }),
        new User({
          id: 2,
          nome: 'User 2',
          email: 'user2@example.com',
          rua: 'Street 2',
          numero: '2',
          bairro: 'District 2',
          cidade: 'City 2',
          estado: 'ST',
          cep: '87654321',
        }),
      ];

      userRepository.findAll.mockResolvedValue(users);
      userRepository.count.mockResolvedValue(2);

      const result = await useCase.execute();

      expect(userRepository.findAll).toHaveBeenCalledWith(undefined);
      expect(userRepository.count).toHaveBeenCalledWith(undefined);
      expect(result).toEqual({
        data: users,
        total: 2,
      });
    });

    it('should pass options to repository methods', async () => {
      const options: FindAllOptions = {
        page: 1,
        limit: 10,
        status: UserStatus.ATIVO,
        search: 'test',
      };

      const users = [
        new User({
          id: 1,
          nome: 'Test User',
          email: 'test@example.com',
          rua: 'Test Street',
          numero: '123',
          bairro: 'Test District',
          cidade: 'Test City',
          estado: 'TS',
          cep: '12345678',
        }),
      ];

      userRepository.findAll.mockResolvedValue(users);
      userRepository.count.mockResolvedValue(1);

      const result = await useCase.execute(options);

      expect(userRepository.findAll).toHaveBeenCalledWith(options);
      expect(userRepository.count).toHaveBeenCalledWith(options);
      expect(result).toEqual({
        data: users,
        total: 1,
      });
    });

    it('should return empty array when no users found', async () => {
      userRepository.findAll.mockResolvedValue([]);
      userRepository.count.mockResolvedValue(0);

      const result = await useCase.execute();

      expect(result).toEqual({
        data: [],
        total: 0,
      });
    });

    it('should call findAll and count in parallel', async () => {
      const users = [
        new User({
          id: 1,
          nome: 'User',
          email: 'user@example.com',
          rua: 'Street',
          numero: '1',
          bairro: 'District',
          cidade: 'City',
          estado: 'ST',
          cep: '12345678',
        }),
      ];

      userRepository.findAll.mockResolvedValue(users);
      userRepository.count.mockResolvedValue(1);

      await useCase.execute();

      expect(userRepository.findAll).toHaveBeenCalled();
      expect(userRepository.count).toHaveBeenCalled();
    });
  });
});
