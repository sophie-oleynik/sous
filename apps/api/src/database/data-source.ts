// Entry point for the TypeORM CLI (migration:generate / run / revert).
import { existsSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { validateEnv } from '../config/env.validation.js';
import { buildDataSourceOptions } from './database.config.js';

for (const path of ['.env', '../../.env']) {
  if (existsSync(path)) process.loadEnvFile(path);
}

const env = validateEnv(process.env);

export default new DataSource({
  ...buildDataSourceOptions(env),
  entities: [`${import.meta.dirname}/../**/*.entity.{ts,js}`],
});
