import { Module } from '@nestjs/common';
import { KnexModule } from './infrastructure/database/knex/knex.module';
import { UsersController } from './presentation/controllers/users.controller';
import { CreateUserUseCase } from './application/use-cases/create-user.use-case';
import { FindAllUsersUseCase } from './application/use-cases/find-all-users.use-case';
import { FindUserUseCase } from './application/use-cases/find-user.use-case';
import { UpdateUserUseCase } from './application/use-cases/update-user.use-case';
import { DeleteUserUseCase } from './application/use-cases/delete-user.use-case';
import { IUserRepository } from './domain/repositories/user.repository.interface';
import { KnexUserRepository } from './infrastructure/repositories/knex-user.repository';

@Module({
  imports: [KnexModule],
  controllers: [UsersController],
  providers: [
    CreateUserUseCase,
    FindAllUsersUseCase,
    FindUserUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
    {
      provide: IUserRepository,
      useClass: KnexUserRepository,
    },
  ],
})
export class AppModule {}
