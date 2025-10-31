import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';
import { UserStatus } from '../../domain/entities/user.entity';

export class CreateUserDto {
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  @IsString()
  @Length(2, 100, { message: 'Nome deve ter entre 2 e 100 caracteres' })
  nome: string;

  @IsNotEmpty({ message: 'Email é obrigatório' })
  @IsEmail({}, { message: 'Email inválido' })
  email: string;

  @IsNotEmpty({ message: 'Rua é obrigatória' })
  @IsString()
  rua: string;

  @IsNotEmpty({ message: 'Número é obrigatório' })
  @IsString()
  numero: string;

  @IsNotEmpty({ message: 'Bairro é obrigatório' })
  @IsString()
  bairro: string;

  @IsOptional()
  @IsString()
  complemento?: string;

  @IsNotEmpty({ message: 'Cidade é obrigatória' })
  @IsString()
  cidade: string;

  @IsNotEmpty({ message: 'Estado é obrigatório' })
  @IsString()
  @Length(2, 2, { message: 'Estado deve ter 2 caracteres (UF)' })
  estado: string;

  @IsNotEmpty({ message: 'CEP é obrigatório' })
  @IsString()
  @Length(8, 9, { message: 'CEP inválido' })
  cep: string;

  @IsOptional()
  @IsEnum(UserStatus, { message: 'Status deve ser "ativo" ou "inativo"' })
  status?: UserStatus;
}
