import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

/**
 * Flat config (ESLint 9). The repo shipped the plugins and the `lint` script but
 * no config file, so `npm run lint` errored out. This wires the standard
 * Vite + React + TypeScript stack the project already depends on.
 */
export default tseslint.config(
  { ignores: ['dist', 'node_modules', '.vite-react-ssg-temp'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  // Config and data files run in Node and legitimately use its globals.
  {
    files: ['*.{js,ts}', 'src/data/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
);
