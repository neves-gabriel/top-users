import { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  await knex('users').del();

  await knex('users').insert([
    {
      nome: 'João da Silva',
      email: 'joao.silva@example.com',
      rua: 'Rua das Flores',
      numero: '123',
      bairro: 'Centro',
      complemento: 'Apto 101',
      cidade: 'São Paulo',
      estado: 'SP',
      cep: '01010-000',
      status: 'ativo',
      is_deleted: false,
    },
    {
      nome: 'Maria Santos',
      email: 'maria.santos@example.com',
      rua: 'Av. Paulista',
      numero: '1000',
      bairro: 'Bela Vista',
      complemento: null,
      cidade: 'São Paulo',
      estado: 'SP',
      cep: '01310-100',
      status: 'ativo',
      is_deleted: false,
    },
    {
      nome: 'Pedro Oliveira',
      email: 'pedro.oliveira@example.com',
      rua: 'Rua Augusta',
      numero: '500',
      bairro: 'Consolação',
      complemento: 'Sala 5',
      cidade: 'São Paulo',
      estado: 'SP',
      cep: '01305-000',
      status: 'ativo',
      is_deleted: false,
    },
    {
      nome: 'Ana Costa',
      email: 'ana.costa@example.com',
      rua: 'Rua Oscar Freire',
      numero: '200',
      bairro: 'Jardins',
      complemento: null,
      cidade: 'São Paulo',
      estado: 'SP',
      cep: '01426-000',
      status: 'inativo',
      is_deleted: false,
    },
    {
      nome: 'Carlos Pereira',
      email: 'carlos.pereira@example.com',
      rua: 'Av. Faria Lima',
      numero: '3000',
      bairro: 'Itaim Bibi',
      complemento: 'Conj 101',
      cidade: 'São Paulo',
      estado: 'SP',
      cep: '04538-132',
      status: 'ativo',
      is_deleted: false,
    },
  ]);

  console.log('✅ Users seeded successfully');
}
