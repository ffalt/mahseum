import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['test/**/*.test.{ts,tsx}'],
    setupFiles: ['test/setup.ts'],
    unstubGlobals: true,
    restoreMocks: true,
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/app/data.ts', 'src/app/type.ts', 'src/vite-env.d.ts'],
      reportsDirectory: 'local/coverage',
      reporter: ['text', 'html'],
      thresholds: { statements: 98, branches: 98, functions: 98, lines: 98 }
    }
  }
})
