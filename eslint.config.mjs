// @ts-check
import stylistic from '@stylistic/eslint-plugin';
import withNuxt from './.nuxt/eslint.config.mjs';

export default withNuxt(
  {
    files: ['**/*.vue'],
    rules: {
      'vue/no-restricted-syntax': ['error', { // no-nested-ternary only reads the script
        message: 'No nested ternaries: a named computed or a function with early return',
        selector: 'VElement ConditionalExpression > ConditionalExpression',
      }],
    },
  },
  {
    rules: {
      'no-nested-ternary': 'error',
      'vue/multi-word-component-names': 'off',
    },
  },
  {
    plugins: { '@stylistic': stylistic },
    rules: { // every if with braces and its body on its own line
      'curly': ['error', 'all'],
      '@stylistic/curly-newline': ['error', { consistent: true, IfStatementAlternative: 'always', IfStatementConsequent: 'always' }],
    },
  },
);
