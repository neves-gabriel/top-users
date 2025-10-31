# top-users

Microserviço de gerenciamento de usuários com NestJS e PostgreSQL.

## Stack

- NestJS + TypeScript
- PostgreSQL + Knex.js
- TCP Transport
- Jest

## Arquitetura

Segue DDD com separação em camadas: domain, application, infrastructure e presentation.

## Entidade

```typescript
{
  id: number;
  nome: string;
  email: string;
  rua: string;
  numero: string;
  bairro: string;
  complemento?: string;
  cidade: string;
  estado: string;
  cep: string;
  status: 'ativo' | 'inativo';
  is_deleted: boolean;
  created: Date;
  updated: Date;
  deleted?: Date;
}
```

## Instalação

```bash
npm install
cp .env.example .env
```

Configure o `.env` com suas credenciais do PostgreSQL:

```env
NODE_ENV=development
TCP_PORT=3334

DB_HOST=localhost
DB_PORT=5432
DB_NAME=users_db
DB_USER=postgres
DB_PASSWORD=postgres
```

Execute as migrations:

```bash
npm run migrate:latest
npm run seed:run  # opcional
```

## Executar

```bash
# desenvolvimento
npm run start:dev

# produção
npm run build
npm run start:prod
```

## Testes

```bash
# testes E2E
npm run test:e2e

# testes unitários com cobertura
npm run test:cov
```

Cobertura mínima: 80% (branches, functions, lines, statements).

## Migrations

```bash
npm run migrate:make nome_da_migration
npm run migrate:latest
npm run migrate:rollback
```

## Comunicação

Microserviço TCP na porta 3334. Comandos disponíveis:

- `users.create` - Criar usuário
- `users.findAll` - Listar (com paginação)
- `users.findOne` - Buscar por ID
- `users.update` - Atualizar
- `users.delete` - Soft delete
- `users.exists` - Verificar existência

## Notas

- Implementa soft delete (usuários não são removidos fisicamente)
- Email único por usuário ativo
- Validação com class-validator

---

**Desenvolvido por Gabriel Neves**
