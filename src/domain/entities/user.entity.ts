export enum UserStatus {
  ATIVO = 'ativo',
  INATIVO = 'inativo',
}

export class User {
  id?: number;
  nome: string;
  email: string;
  rua: string;
  numero: string;
  bairro: string;
  complemento?: string;
  cidade: string;
  estado: string;
  cep: string;
  status: UserStatus;
  is_deleted: boolean;
  created?: Date;
  updated?: Date;
  deleted?: Date;

  constructor(partial: Partial<User>) {
    Object.assign(this, partial);

    // Defaults
    if (this.status === undefined) {
      this.status = UserStatus.ATIVO;
    }
    if (this.is_deleted === undefined) {
      this.is_deleted = false;
    }
  }

  // Domain methods
  activate(): void {
    this.status = UserStatus.ATIVO;
  }

  deactivate(): void {
    this.status = UserStatus.INATIVO;
  }

  softDelete(): void {
    this.is_deleted = true;
    this.deleted = new Date();
  }

  isDeleted(): boolean {
    return this.is_deleted;
  }

  isActive(): boolean {
    return this.status === UserStatus.ATIVO && !this.is_deleted;
  }
}
