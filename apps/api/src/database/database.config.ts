import type { DataSourceOptions } from 'typeorm';
import type { Env } from '../config/env.validation.js';

type DbEnv = Pick<
  Env,
  'POSTGRES_HOST' | 'POSTGRES_PORT' | 'POSTGRES_USER' | 'POSTGRES_PASSWORD' | 'POSTGRES_DB'
>;

export function buildDataSourceOptions(env: DbEnv): DataSourceOptions {
  return {
    type: 'postgres',
    host: env.POSTGRES_HOST,
    port: env.POSTGRES_PORT,
    username: env.POSTGRES_USER,
    password: env.POSTGRES_PASSWORD,
    database: env.POSTGRES_DB,
    // Schema changes go through migrations only, never `synchronize`.
    synchronize: false,
    // gen_random_uuid() is built in on modern Postgres via pgcrypto.
    uuidExtension: 'pgcrypto',
    migrations: [`${import.meta.dirname}/migrations/*.{ts,js}`],
  };
}
