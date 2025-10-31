import { Inject, Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { User } from '../../domain/entities/user.entity';
import { IUserRepository } from '../../domain/repositories/user.repository.interface';
import { UpdateUserDto } from '../dto/update-user.dto';

@Injectable()
export class UpdateUserUseCase {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(id: number, dto: UpdateUserDto): Promise<User> {
    const existingUser = await this.userRepository.findById(id);
    if (!existingUser || existingUser.is_deleted) {
      throw new NotFoundException(`Usuário com ID ${id} não encontrado`);
    }

    if (dto.email && dto.email !== existingUser.email) {
      const userWithEmail = await this.userRepository.findByEmail(dto.email);
      if (userWithEmail && userWithEmail.id !== id) {
        throw new ConflictException('Email já cadastrado');
      }
    }

    const updatedUser = await this.userRepository.update(id, dto);

    if (!updatedUser) {
      throw new NotFoundException(`Erro ao atualizar usuário com ID ${id}`);
    }

    return updatedUser;
  }
}
