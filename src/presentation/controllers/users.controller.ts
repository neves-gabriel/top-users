import { Controller, UsePipes, ValidationPipe } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CreateUserDto } from '../../application/dto/create-user.dto';
import { UpdateUserDto } from '../../application/dto/update-user.dto';
import { CreateUserUseCase } from '../../application/use-cases/create-user.use-case';
import { FindAllUsersUseCase } from '../../application/use-cases/find-all-users.use-case';
import { FindUserUseCase } from '../../application/use-cases/find-user.use-case';
import { UpdateUserUseCase } from '../../application/use-cases/update-user.use-case';
import { DeleteUserUseCase } from '../../application/use-cases/delete-user.use-case';
import { FindAllOptions } from '../../domain/repositories/user.repository.interface';

@Controller()
export class UsersController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly findAllUsersUseCase: FindAllUsersUseCase,
    private readonly findUserUseCase: FindUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) {}

  @MessagePattern({ cmd: 'users.create' })
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async create(@Payload() createUserDto: CreateUserDto) {
    return this.createUserUseCase.execute(createUserDto);
  }

  @MessagePattern({ cmd: 'users.findAll' })
  async findAll(@Payload() options?: FindAllOptions) {
    return this.findAllUsersUseCase.execute(options);
  }

  @MessagePattern({ cmd: 'users.findOne' })
  async findOne(@Payload() id: number) {
    return this.findUserUseCase.execute(id);
  }

  @MessagePattern({ cmd: 'users.update' })
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async update(@Payload() payload: { id: number; data: UpdateUserDto }) {
    return this.updateUserUseCase.execute(payload.id, payload.data);
  }

  @MessagePattern({ cmd: 'users.delete' })
  async delete(@Payload() id: number) {
    await this.deleteUserUseCase.execute(id);
    return { success: true, message: 'Usuário deletado com sucesso' };
  }

  @MessagePattern({ cmd: 'users.exists' })
  async exists(@Payload() id: number) {
    try {
      const user = await this.findUserUseCase.execute(id);
      return { exists: true, user };
    } catch {
      return { exists: false };
    }
  }
}
