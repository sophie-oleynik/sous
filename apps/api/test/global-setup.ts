import { existsSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { validateEnv } from '../src/config/env.validation.js';
import { buildDataSourceOptions } from '../src/database/database.config.js';

/** Migrates once before all suites; suites run in parallel and must not race on the schema. */
export default async function setup() {
  for (const path of ['.env', '../../.env']) {
    if (existsSync(path)) process.loadEnvFile(path);
  }
  const dataSource = new DataSource(buildDataSourceOptions(validateEnv(process.env)));
  await dataSource.initialize();
  await dataSource.runMigrations();
  await dataSource.destroy();
}
