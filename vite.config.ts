import react from '@vitejs/plugin-react';
import { sinConexion } from './plataformas/web/sinConexion';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), sinConexion()],
  build: { outDir: 'dist' },
  test: { testTimeout: 60_000, maxWorkers: 8, hookTimeout: 120_000, include: ['pruebas/reglas/**/*.test.ts'], env: mode === 'mil-vidas' ? { VIDAS_POR_LOTE: '125' } : {} },
}));
