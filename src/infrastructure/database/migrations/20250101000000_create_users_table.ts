import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.raw(`
    DO $$ BEGIN
      CREATE TYPE user_status AS ENUM ('ativo', 'inativo');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;
  `);

  await knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('nome', 100).notNullable();
    table.string('email', 255).notNullable();
    table.string('rua', 255).notNullable();
    table.string('numero', 20).notNullable();
    table.string('bairro', 100).notNullable();
    table.string('complemento', 100).nullable();
    table.string('cidade', 100).notNullable();
    table.string('estado', 2).notNullable();
    table.string('cep', 9).notNullable();
    table.specificType('status', 'user_status').notNullable().defaultTo('ativo');
    table.boolean('is_deleted').notNullable().defaultTo(false);
    table.timestamp('created').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated').notNullable().defaultTo(knex.fn.now());
    table.timestamp('deleted').nullable();

    table.index('email');
    table.index('is_deleted');
    table.index(['email', 'is_deleted']);

    table.unique(['email'], {
      indexName: 'users_email_unique',
      predicate: knex.whereRaw('is_deleted = false'),
    });
  });

  await knex.raw(`
    CREATE OR REPLACE FUNCTION update_updated_column()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    CREATE TRIGGER update_users_updated
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_column();
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('users');
  await knex.raw('DROP TYPE IF EXISTS user_status');
  await knex.raw('DROP FUNCTION IF EXISTS update_updated_column CASCADE');
}
