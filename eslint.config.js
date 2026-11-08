// Configuración plana de ESLint 9. Reproduce las reglas de la antigua .eslintrc.cjs para el
// código TypeScript de src/ y dev/qa/; no agrega reglas nuevas.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';

const ARCHIVOS = ['**/*.{ts,tsx}'];

export default [
  { ignores: ['dist/**', '.qa-results/**', 'node_modules/**'] },
  { ...js.configs.recommended, files: ARCHIVOS },
  { ...react.configs.flat.recommended, files: ARCHIVOS },
  { ...react.configs.flat['jsx-runtime'], files: ARCHIVOS },
  {
    files: ARCHIVOS,
    languageOptions: {
      parser: tseslint.parser,
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
    plugins: { 'react-hooks': reactHooks },
    settings: { react: { version: 'detect' } },
    rules: {
      // Solo las dos reglas clásicas; las del React Compiler (v7) se evaluarán aparte.
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react/prop-types': 'off',
      // TypeScript ya comprueba identificadores y globales.
      'no-undef': 'off',
      'no-unused-vars': ['error', { args: 'none', varsIgnorePattern: '^_' }],
    },
  },
];
