// @ts-check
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
);
