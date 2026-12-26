import js from '@eslint/js'
import { defineConfig } from 'eslint/config'
import tseslint from 'typescript-eslint'
import hooks from 'eslint-plugin-react-hooks'

export default defineConfig(
  {
    ignores: [
      'dist/**',
      '.expo/**',
      'coverage/**',
      'deferred/**',
      'ios/**',
      'vendor/**',
      'build/**',
    ],
  },
  js.configs.recommended,
  {
    files: ['*.config.js', 'scripts/*.cjs'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: { __dirname: 'readonly', process: 'readonly' },
    },
  },
  { files: ['**/*.{ts,tsx}'], extends: [tseslint.configs.recommended] },
  {
    files: ['src/**/*.{ts,tsx}'],

    extends: [hooks.configs.flat.recommended],
  },
)
