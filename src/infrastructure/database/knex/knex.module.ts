import { Module, Global } from '@nestjs/common';
import knex, { Knex } from 'knex';
import knexConfig from './knexfile';

export const KNEX_CONNECTION = Symbol('KNEX_CONNECTION');

@Global()
@Module({
  providers: [
    {
      provide: KNEX_CONNECTION,
      useFactory: async (): Promise<Knex> => {
        const connection = knex(knexConfig);

        try {
          await connection.raw('SELECT 1');
          console.log('✅ Database connected successfully');
        } catch (error) {
          console.error('❌ Database connection failed:', error);
          throw error;
        }

        return connection;
      },
    },
  ],
  exports: [KNEX_CONNECTION],
})
export class KnexModule {}
