import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'MurknaMurklor/'] },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
    },
    rules: {
      'no-var': 'error',
      'prefer-const': 'error',
      eqeqeq: ['error', 'always'],
    },
  },
  {
    files: ['*.config.js', 'vite-plugins/**/*.js'],
    languageOptions: { globals: globals.node },
  },
];
