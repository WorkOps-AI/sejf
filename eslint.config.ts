import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['**/dist', 'playwright-report', 'test-results']),
  js.configs.recommended,
  // Reguły z informacją o typach wyłapują m.in. obietnice bez await.
  tseslint.configs.strictTypeChecked,
  { languageOptions: { parserOptions: { projectService: true } } },
  { files: ['apps/web/**/*.tsx'], extends: [reactHooks.configs.flat.recommended] },
);
