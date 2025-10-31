import { validate } from 'class-validator';
import { CreateUserDto } from './create-user.dto';
import { UserStatus } from '../../domain/entities/user.entity';

describe('CreateUserDto', () => {
  it('should pass validation with valid data', async () => {
    const dto = new CreateUserDto();
    dto.nome = 'Test User';
    dto.email = 'test@example.com';
    dto.rua = 'Test Street';
    dto.numero = '123';
    dto.bairro = 'Test District';
    dto.cidade = 'Test City';
    dto.estado = 'TS';
    dto.cep = '12345678';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should pass validation with optional fields', async () => {
    const dto = new CreateUserDto();
    dto.nome = 'Test User';
    dto.email = 'test@example.com';
    dto.rua = 'Test Street';
    dto.numero = '123';
    dto.bairro = 'Test District';
    dto.complemento = 'Apt 456';
    dto.cidade = 'Test City';
    dto.estado = 'TS';
    dto.cep = '12345678';
    dto.status = UserStatus.ATIVO;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail validation when nome is missing', async () => {
    const dto = new CreateUserDto();
    dto.email = 'test@example.com';
    dto.rua = 'Test Street';
    dto.numero = '123';
    dto.bairro = 'Test District';
    dto.cidade = 'Test City';
    dto.estado = 'TS';
    dto.cep = '12345678';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'nome')).toBe(true);
  });

  it('should fail validation when email is invalid', async () => {
    const dto = new CreateUserDto();
    dto.nome = 'Test User';
    dto.email = 'invalid-email';
    dto.rua = 'Test Street';
    dto.numero = '123';
    dto.bairro = 'Test District';
    dto.cidade = 'Test City';
    dto.estado = 'TS';
    dto.cep = '12345678';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'email')).toBe(true);
  });

  it('should fail validation when nome is too short', async () => {
    const dto = new CreateUserDto();
    dto.nome = 'A';
    dto.email = 'test@example.com';
    dto.rua = 'Test Street';
    dto.numero = '123';
    dto.bairro = 'Test District';
    dto.cidade = 'Test City';
    dto.estado = 'TS';
    dto.cep = '12345678';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'nome')).toBe(true);
  });

  it('should fail validation when estado length is invalid', async () => {
    const dto = new CreateUserDto();
    dto.nome = 'Test User';
    dto.email = 'test@example.com';
    dto.rua = 'Test Street';
    dto.numero = '123';
    dto.bairro = 'Test District';
    dto.cidade = 'Test City';
    dto.estado = 'TST';
    dto.cep = '12345678';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'estado')).toBe(true);
  });

  it('should fail validation when cep is too short', async () => {
    const dto = new CreateUserDto();
    dto.nome = 'Test User';
    dto.email = 'test@example.com';
    dto.rua = 'Test Street';
    dto.numero = '123';
    dto.bairro = 'Test District';
    dto.cidade = 'Test City';
    dto.estado = 'TS';
    dto.cep = '123';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'cep')).toBe(true);
  });

  it('should fail validation when status is invalid', async () => {
    const dto = new CreateUserDto();
    dto.nome = 'Test User';
    dto.email = 'test@example.com';
    dto.rua = 'Test Street';
    dto.numero = '123';
    dto.bairro = 'Test District';
    dto.cidade = 'Test City';
    dto.estado = 'TS';
    dto.cep = '12345678';
    (dto as any).status = 'invalid-status';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'status')).toBe(true);
  });
});
