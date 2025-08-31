import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactPlugin from 'eslint-plugin-react';
import prettierConfig from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  // Base configurations
  {
    ignores: ['dist/', 'node_modules/'],
  },

  // Rules for all files
  ...tseslint.configs.recommended,
  prettierConfig,

  // Configuration for React files
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      react: reactPlugin,
      'react-hooks': reactHooks,
    },
    languageOptions: {
      ...reactPlugin.configs.flat.languageOptions,
      globals: {
        ...globals.browser,
      },
    },
    rules: {
      ...reactPlugin.configs.flat.rules,
      ...reactHooks.configs.recommended.rules,
      curly: ['error', 'all'],
      'react/react-in-jsx-scope': 'off', // Not needed with modern React
      'react/prop-types': 'off', // Not needed with TypeScript
    },
  },

  // Configuration for config files (like webpack.config.js)
  {
    files: ['webpack.*.js', 'postcss.config.js', 'tailwind.config.js'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  }
);
