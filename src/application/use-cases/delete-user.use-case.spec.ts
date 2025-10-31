import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { DeleteUserUseCase } from './delete-user.use-case';
import { IUserRepository } from '../../domain/repositories/user.repository.interface';
import { User } from '../../domain/entities/user.entity';

describe('DeleteUserUseCase', () => {
  let useCase: DeleteUserUseCase;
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
        DeleteUserUseCase,
        {
          provide: IUserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    useCase = module.get<DeleteUserUseCase>(DeleteUserUseCase);
    userRepository = module.get(IUserRepository);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  describe('execute', () => {
    const userId = 1;
    const mockUser = new User({
      id: userId,
      nome: 'Test User',
      email: 'test@example.com',
      rua: 'Test Street',
      numero: '123',
      bairro: 'Test District',
      cidade: 'Test City',
      estado: 'TS',
      cep: '12345678',
      is_deleted: false,
    });

    it('should soft delete user successfully', async () => {
      userRepository.findById.mockResolvedValue(mockUser);
      userRepository.softDelete.mockResolvedValue(true);

      await useCase.execute(userId);

      expect(userRepository.findById).toHaveBeenCalledWith(userId);
      expect(userRepository.softDelete).toHaveBeenCalledWith(userId);
    });

    it('should throw NotFoundException when user not found', async () => {
      userRepository.findById.mockResolvedValue(null);

      await expect(useCase.execute(userId)).rejects.toThrow(NotFoundException);
      await expect(useCase.execute(userId)).rejects.toThrow(
        `Usuário com ID ${userId} não encontrado`,
      );

      expect(userRepository.findById).toHaveBeenCalledWith(userId);
      expect(userRepository.softDelete).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when user is already deleted', async () => {
      const deletedUser = new User({
        id: userId,
        nome: 'Deleted User',
        email: 'deleted@example.com',
        rua: 'Test Street',
        numero: '123',
        bairro: 'Test District',
        cidade: 'Test City',
        estado: 'TS',
        cep: '12345678',
        is_deleted: true,
      });

      userRepository.findById.mockResolvedValue(deletedUser);

      await expect(useCase.execute(userId)).rejects.toThrow(NotFoundException);
      await expect(useCase.execute(userId)).rejects.toThrow(
        `Usuário com ID ${userId} não encontrado`,
      );

      expect(userRepository.softDelete).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when soft delete fails', async () => {
      userRepository.findById.mockResolvedValue(mockUser);
      userRepository.softDelete.mockResolvedValue(false);

      await expect(useCase.execute(userId)).rejects.toThrow(NotFoundException);
      await expect(useCase.execute(userId)).rejects.toThrow(
        `Erro ao deletar usuário com ID ${userId}`,
      );

      expect(userRepository.findById).toHaveBeenCalledWith(userId);
      expect(userRepository.softDelete).toHaveBeenCalledWith(userId);
    });

    it('should handle different user IDs', async () => {
      const differentUserId = 999;
      const differentUser = new User({
        id: differentUserId,
        nome: 'Different User',
        email: 'different@example.com',
        rua: 'Different Street',
        numero: '999',
        bairro: 'Different District',
        cidade: 'Different City',
        estado: 'DF',
        cep: '99999999',
        is_deleted: false,
      });

      userRepository.findById.mockResolvedValue(differentUser);
      userRepository.softDelete.mockResolvedValue(true);

      await useCase.execute(differentUserId);

      expect(userRepository.findById).toHaveBeenCalledWith(differentUserId);
      expect(userRepository.softDelete).toHaveBeenCalledWith(differentUserId);
    });
  });
});
