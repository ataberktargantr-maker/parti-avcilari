import { defineConfig } from 'vitest/config';

/** Firebase emülatörü açıkken çalışan testler: npm run emu. */
export default defineConfig({
  test: { include: ['tests/emu/**/*.emu.js'], environment: 'node', testTimeout: 20_000 },
});
