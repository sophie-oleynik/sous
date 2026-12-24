import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    globalSetup: './test/global-setup.ts',
    root: './',
    include: ['**/*.e2e-spec.ts'],
  },
});
