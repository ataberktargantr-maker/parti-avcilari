import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist', 'dist-test', 'dist-emu', 'playwright-report*', 'test-results'] },
  js.configs.recommended,
  {
    files: ['src/**/*.js', 'e2e*/**/*.js'],
    languageOptions: { globals: globals.browser },
    rules: { 'no-empty': ['error', { allowEmptyCatch: true }] },
  },
  { files: ['src/sw.js'], languageOptions: { globals: { ...globals.serviceworker, __DOSYALAR__: 'readonly' } } },
  { files: ['*.config.js', 'tests/**/*.js', 'e2e*/**/*.js'], languageOptions: { globals: globals.node } },
];
