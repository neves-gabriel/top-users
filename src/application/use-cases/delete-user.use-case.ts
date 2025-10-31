import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IUserRepository } from '../../domain/repositories/user.repository.interface';

@Injectable()
export class DeleteUserUseCase {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(id: number): Promise<void> {
    const user = await this.userRepository.findById(id);
    if (!user || user.is_deleted) {
      throw new NotFoundException(`Usuário com ID ${id} não encontrado`);
    }

    const deleted = await this.userRepository.softDelete(id);

    if (!deleted) {
      throw new NotFoundException(`Erro ao deletar usuário com ID ${id}`);
    }
  }
}
