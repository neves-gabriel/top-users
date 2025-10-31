import { User, UserStatus } from './user.entity';

describe('User Entity', () => {
  describe('constructor', () => {
    it('should create a user with provided data', () => {
      const userData = {
        nome: 'Test User',
        email: 'test@example.com',
        rua: 'Test Street',
        numero: '123',
        bairro: 'Test District',
        cidade: 'Test City',
        estado: 'TS',
        cep: '12345678',
      };

      const user = new User(userData);

      expect(user.nome).toBe('Test User');
      expect(user.email).toBe('test@example.com');
      expect(user.status).toBe(UserStatus.ATIVO);
      expect(user.is_deleted).toBe(false);
    });

    it('should set default status to ATIVO', () => {
      const user = new User({
        nome: 'Test',
        email: 'test@test.com',
        rua: 'Test',
        numero: '1',
        bairro: 'Test',
        cidade: 'Test',
        estado: 'TS',
        cep: '12345678',
      });

      expect(user.status).toBe(UserStatus.ATIVO);
    });

    it('should set default is_deleted to false', () => {
      const user = new User({
        nome: 'Test',
        email: 'test@test.com',
        rua: 'Test',
        numero: '1',
        bairro: 'Test',
        cidade: 'Test',
        estado: 'TS',
        cep: '12345678',
      });

      expect(user.is_deleted).toBe(false);
    });
  });

  describe('activate', () => {
    it('should set status to ATIVO', () => {
      const user = new User({
        nome: 'Test',
        email: 'test@test.com',
        rua: 'Test',
        numero: '1',
        bairro: 'Test',
        cidade: 'Test',
        estado: 'TS',
        cep: '12345678',
        status: UserStatus.INATIVO,
      });

      user.activate();

      expect(user.status).toBe(UserStatus.ATIVO);
    });
  });

  describe('deactivate', () => {
    it('should set status to INATIVO', () => {
      const user = new User({
        nome: 'Test',
        email: 'test@test.com',
        rua: 'Test',
        numero: '1',
        bairro: 'Test',
        cidade: 'Test',
        estado: 'TS',
        cep: '12345678',
      });

      user.deactivate();

      expect(user.status).toBe(UserStatus.INATIVO);
    });
  });

  describe('softDelete', () => {
    it('should mark user as deleted', () => {
      const user = new User({
        nome: 'Test',
        email: 'test@test.com',
        rua: 'Test',
        numero: '1',
        bairro: 'Test',
        cidade: 'Test',
        estado: 'TS',
        cep: '12345678',
      });

      user.softDelete();

      expect(user.is_deleted).toBe(true);
      expect(user.deleted).toBeDefined();
      expect(user.deleted).toBeInstanceOf(Date);
    });
  });

  describe('isDeleted', () => {
    it('should return true if user is deleted', () => {
      const user = new User({
        nome: 'Test',
        email: 'test@test.com',
        rua: 'Test',
        numero: '1',
        bairro: 'Test',
        cidade: 'Test',
        estado: 'TS',
        cep: '12345678',
        is_deleted: true,
      });

      expect(user.isDeleted()).toBe(true);
    });

    it('should return false if user is not deleted', () => {
      const user = new User({
        nome: 'Test',
        email: 'test@test.com',
        rua: 'Test',
        numero: '1',
        bairro: 'Test',
        cidade: 'Test',
        estado: 'TS',
        cep: '12345678',
      });

      expect(user.isDeleted()).toBe(false);
    });
  });

  describe('isActive', () => {
    it('should return true if user is active and not deleted', () => {
      const user = new User({
        nome: 'Test',
        email: 'test@test.com',
        rua: 'Test',
        numero: '1',
        bairro: 'Test',
        cidade: 'Test',
        estado: 'TS',
        cep: '12345678',
        status: UserStatus.ATIVO,
        is_deleted: false,
      });

      expect(user.isActive()).toBe(true);
    });

    it('should return false if user is inactive', () => {
      const user = new User({
        nome: 'Test',
        email: 'test@test.com',
        rua: 'Test',
        numero: '1',
        bairro: 'Test',
        cidade: 'Test',
        estado: 'TS',
        cep: '12345678',
        status: UserStatus.INATIVO,
        is_deleted: false,
      });

      expect(user.isActive()).toBe(false);
    });

    it('should return false if user is deleted', () => {
      const user = new User({
        nome: 'Test',
        email: 'test@test.com',
        rua: 'Test',
        numero: '1',
        bairro: 'Test',
        cidade: 'Test',
        estado: 'TS',
        cep: '12345678',
        status: UserStatus.ATIVO,
        is_deleted: true,
      });

      expect(user.isActive()).toBe(false);
    });
  });
});
