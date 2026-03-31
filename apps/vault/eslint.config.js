// import js from '@eslint/js'
// import globals from 'globals'
// import reactHooks from 'eslint-plugin-react-hooks'
// import reactRefresh from 'eslint-plugin-react-refresh'
// import tseslint from 'typescript-eslint'
// import prettierConfig from 'eslint-config-prettier'
// import prettierPlugin from 'eslint-plugin-prettier'

// export default tseslint.config(
//   { ignores: ['dist'] },
//   // Base configuration for all TypeScript files
//   {
//     extends: [js.configs.recommended, ...tseslint.configs.recommended],
//     files: ['**/*.{ts,tsx}'],
//     languageOptions: {
//       ecmaVersion: 2020,
//       globals: globals.browser,
//       parser: tseslint.parser,
//       parserOptions: {
//         project: './tsconfig.app.json',
//         tsconfigRootDir: '.',
//       },
//     },
//     plugins: {
//       'react-hooks': reactHooks,
//       'react-refresh': reactRefresh,
//       'prettier': prettierPlugin,
//     },
//     rules: {
//       ...reactHooks.configs.recommended.rules,
//       // Enforce 2-space indentation
//       'indent': ['error', 2, {
//         'SwitchCase': 1,
//         'VariableDeclarator': 1,
//         'outerIIFEBody': 1,
//         'MemberExpression': 1,
//         'FunctionDeclaration': { 'parameters': 1, 'body': 1 },
//         'FunctionExpression': { 'parameters': 1, 'body': 1 },
//         'CallExpression': { 'arguments': 1 },
//         'ArrayExpression': 1,
//         'ObjectExpression': 1,
//         'ImportDeclaration': 1,
//         'flatTernaryExpressions': false,
//         'ignoreComments': false
//       }],
//       '@typescript-eslint/indent': ['error', 2],
//       // Prettier integration
//       'prettier/prettier': ['error', {}, { usePrettierrc: true }],
//       // Warning for any 'any' type
//       '@typescript-eslint/no-explicit-any': 'warn',
//       // Enforce TypeScript strict checking
//       '@typescript-eslint/no-unused-vars': 'warn',
//     },
//   },
//   // Specific rules for React component files
//   {
//     files: ['**/*.tsx'],
//     rules: {
//       // Max file length for React component files (500 lines) - set as warning
//       'max-lines': ['warn', {
//         max: 500,
//         skipBlankLines: true,
//         skipComments: true
//       }],
//       // Add a comment to explain the rule
//       'max-lines-per-function': ['warn', {
//         max: 400,
//         skipBlankLines: true,
//         skipComments: true,
//         IIFEs: true
//       }]
//     }
//   },
//   // Configuration for vite.config.ts and other config files
//   {
//     files: ['vite.config.ts', 'eslint.config.js', 'tailwind.config.js', 'postcss.config.js'],
//     languageOptions: {
//       parserOptions: {
//         project: './tsconfig.node.json',
//       },
//     },
//   },
//   prettierConfig,
// )
