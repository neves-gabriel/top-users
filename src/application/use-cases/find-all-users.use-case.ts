import { Inject, Injectable } from '@nestjs/common';
import { User } from '../../domain/entities/user.entity';
import { IUserRepository, FindAllOptions } from '../../domain/repositories/user.repository.interface';

@Injectable()
export class FindAllUsersUseCase {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(options?: FindAllOptions): Promise<{ data: User[]; total: number }> {
    const [data, total] = await Promise.all([
      this.userRepository.findAll(options),
      this.userRepository.count(options),
    ]);

    return { data, total };
  }
}
