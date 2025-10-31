import { IsEmail, IsEnum, IsOptional, IsString, Length } from 'class-validator';
import { UserStatus } from '../../domain/entities/user.entity';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @Length(2, 100, { message: 'Nome deve ter entre 2 e 100 caracteres' })
  nome?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Email inválido' })
  email?: string;

  @IsOptional()
  @IsString()
  rua?: string;

  @IsOptional()
  @IsString()
  numero?: string;

  @IsOptional()
  @IsString()
  bairro?: string;

  @IsOptional()
  @IsString()
  complemento?: string;

  @IsOptional()
  @IsString()
  cidade?: string;

  @IsOptional()
  @IsString()
  @Length(2, 2, { message: 'Estado deve ter 2 caracteres (UF)' })
  estado?: string;

  @IsOptional()
  @IsString()
  @Length(8, 9, { message: 'CEP inválido' })
  cep?: string;

  @IsOptional()
  @IsEnum(UserStatus, { message: 'Status deve ser "ativo" ou "inativo"' })
  status?: UserStatus;
}
