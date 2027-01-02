// @ts-check
import stylistic from '@stylistic/eslint-plugin';
import withNuxt from './.nuxt/eslint.config.mjs';

export default withNuxt(
  {
    rules: {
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
