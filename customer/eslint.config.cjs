const ts = require('typescript-eslint');
module.exports = ts.config(
  { ignores: ['node_modules/**', 'dist/**', '.expo/**', 'android/**', 'ios/**'] },
  ...ts.configs.recommended,
  { languageOptions: { globals: { process: 'readonly', module: 'readonly', require: 'readonly', __dirname: 'readonly', URL: 'readonly', Buffer: 'readonly', console: 'readonly', setTimeout: 'readonly', clearTimeout: 'readonly' } },
    rules: { '@typescript-eslint/no-require-imports': 'off', '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }] } }
);
