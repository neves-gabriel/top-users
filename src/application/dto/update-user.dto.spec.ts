import { validate } from 'class-validator';
import { UpdateUserDto } from './update-user.dto';
import { UserStatus } from '../../domain/entities/user.entity';

describe('UpdateUserDto', () => {
  it('should pass validation with valid data', async () => {
    const dto = new UpdateUserDto();
    dto.nome = 'Updated User';
    dto.email = 'updated@example.com';
    dto.rua = 'Updated Street';
    dto.numero = '456';
    dto.bairro = 'Updated District';
    dto.cidade = 'Updated City';
    dto.estado = 'UP';
    dto.cep = '87654321';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should pass validation with empty dto (all fields optional)', async () => {
    const dto = new UpdateUserDto();

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should pass validation with only one field', async () => {
    const dto = new UpdateUserDto();
    dto.nome = 'Updated Name';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should pass validation with complemento', async () => {
    const dto = new UpdateUserDto();
    dto.complemento = 'Apt 789';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should pass validation with status', async () => {
    const dto = new UpdateUserDto();
    dto.status = UserStatus.INATIVO;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail validation when email is invalid', async () => {
    const dto = new UpdateUserDto();
    dto.email = 'not-an-email';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'email')).toBe(true);
  });

  it('should fail validation when nome is too short', async () => {
    const dto = new UpdateUserDto();
    dto.nome = 'A';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'nome')).toBe(true);
  });

  it('should fail validation when nome is too long', async () => {
    const dto = new UpdateUserDto();
    dto.nome = 'A'.repeat(101);

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'nome')).toBe(true);
  });

  it('should fail validation when estado length is invalid', async () => {
    const dto = new UpdateUserDto();
    dto.estado = 'ABC';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'estado')).toBe(true);
  });

  it('should fail validation when cep is too short', async () => {
    const dto = new UpdateUserDto();
    dto.cep = '123';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'cep')).toBe(true);
  });

  it('should fail validation when cep is too long', async () => {
    const dto = new UpdateUserDto();
    dto.cep = '1234567890';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'cep')).toBe(true);
  });

  it('should fail validation when status is invalid', async () => {
    const dto = new UpdateUserDto();
    (dto as any).status = 'invalid-status';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'status')).toBe(true);
  });
});
