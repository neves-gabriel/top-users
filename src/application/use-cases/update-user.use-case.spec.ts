import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { UpdateUserUseCase } from './update-user.use-case';
import { IUserRepository } from '../../domain/repositories/user.repository.interface';
import { User } from '../../domain/entities/user.entity';
import { UpdateUserDto } from '../dto/update-user.dto';

describe('UpdateUserUseCase', () => {
  let useCase: UpdateUserUseCase;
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
        UpdateUserUseCase,
        {
          provide: IUserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    useCase = module.get<UpdateUserUseCase>(UpdateUserUseCase);
    userRepository = module.get(IUserRepository);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  describe('execute', () => {
    const userId = 1;
    const existingUser = new User({
      id: userId,
      nome: 'Original User',
      email: 'original@example.com',
      rua: 'Original Street',
      numero: '123',
      bairro: 'Original District',
      cidade: 'Original City',
      estado: 'OR',
      cep: '12345678',
      is_deleted: false,
    });

    const updateDto: UpdateUserDto = {
      nome: 'Updated User',
      rua: 'Updated Street',
    };

    it('should update user successfully', async () => {
      const updatedUser = new User({
        ...existingUser,
        ...updateDto,
      });

      userRepository.findById.mockResolvedValue(existingUser);
      userRepository.update.mockResolvedValue(updatedUser);

      const result = await useCase.execute(userId, updateDto);

      expect(userRepository.findById).toHaveBeenCalledWith(userId);
      expect(userRepository.update).toHaveBeenCalledWith(userId, updateDto);
      expect(result).toEqual(updatedUser);
    });

    it('should throw NotFoundException when user not found', async () => {
      userRepository.findById.mockResolvedValue(null);

      await expect(useCase.execute(userId, updateDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(useCase.execute(userId, updateDto)).rejects.toThrow(
        `Usuário com ID ${userId} não encontrado`,
      );

      expect(userRepository.findById).toHaveBeenCalledWith(userId);
      expect(userRepository.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when user is deleted', async () => {
      const deletedUser = new User({
        ...existingUser,
        is_deleted: true,
      });

      userRepository.findById.mockResolvedValue(deletedUser);

      await expect(useCase.execute(userId, updateDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(useCase.execute(userId, updateDto)).rejects.toThrow(
        `Usuário com ID ${userId} não encontrado`,
      );

      expect(userRepository.update).not.toHaveBeenCalled();
    });

    it('should update email when new email is not in use', async () => {
      const updateWithEmail: UpdateUserDto = {
        email: 'newemail@example.com',
      };

      userRepository.findById.mockResolvedValue(existingUser);
      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.update.mockResolvedValue(
        new User({
          ...existingUser,
          email: updateWithEmail.email!,
        }),
      );

      await useCase.execute(userId, updateWithEmail);

      expect(userRepository.findByEmail).toHaveBeenCalledWith(
        updateWithEmail.email,
      );
      expect(userRepository.update).toHaveBeenCalledWith(userId, updateWithEmail);
    });

    it('should throw ConflictException when new email is already in use by another user', async () => {
      const updateWithEmail: UpdateUserDto = {
        email: 'taken@example.com',
      };

      const otherUser = new User({
        id: 2,
        nome: 'Other User',
        email: 'taken@example.com',
        rua: 'Other Street',
        numero: '456',
        bairro: 'Other District',
        cidade: 'Other City',
        estado: 'OT',
        cep: '87654321',
      });

      userRepository.findById.mockResolvedValue(existingUser);
      userRepository.findByEmail.mockResolvedValue(otherUser);

      await expect(useCase.execute(userId, updateWithEmail)).rejects.toThrow(
        ConflictException,
      );
      await expect(useCase.execute(userId, updateWithEmail)).rejects.toThrow(
        'Email já cadastrado',
      );

      expect(userRepository.update).not.toHaveBeenCalled();
    });

    it('should allow updating to same email', async () => {
      const updateWithSameEmail: UpdateUserDto = {
        email: existingUser.email,
        nome: 'Updated Name',
      };

      userRepository.findById.mockResolvedValue(existingUser);
      userRepository.update.mockResolvedValue(
        new User({
          ...existingUser,
          nome: updateWithSameEmail.nome!,
        }),
      );

      await useCase.execute(userId, updateWithSameEmail);

      expect(userRepository.findByEmail).not.toHaveBeenCalled();
      expect(userRepository.update).toHaveBeenCalledWith(
        userId,
        updateWithSameEmail,
      );
    });

    it('should allow updating when email belongs to same user', async () => {
      const updateWithEmail: UpdateUserDto = {
        email: 'newemail@example.com',
      };

      userRepository.findById.mockResolvedValue(existingUser);
      userRepository.findByEmail.mockResolvedValue(existingUser);
      userRepository.update.mockResolvedValue(
        new User({
          ...existingUser,
          email: updateWithEmail.email!,
        }),
      );

      await useCase.execute(userId, updateWithEmail);

      expect(userRepository.update).toHaveBeenCalledWith(userId, updateWithEmail);
    });

    it('should throw NotFoundException when update fails', async () => {
      userRepository.findById.mockResolvedValue(existingUser);
      userRepository.update.mockResolvedValue(null);

      await expect(useCase.execute(userId, updateDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(useCase.execute(userId, updateDto)).rejects.toThrow(
        `Erro ao atualizar usuário com ID ${userId}`,
      );
    });
  });
});
