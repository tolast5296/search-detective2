import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import reactHooksPlugin from 'eslint-plugin-react-hooks'

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooksPlugin,
    },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
  // --- import制約: プロセス間境界 ---
  {
    files: ['src/main/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@renderer/*', '@renderer/**'],
              message: 'main/ から renderer/ へのimportは禁止です。IPC経由で通信してください。',
            },
            {
              group: ['@preload/*', '@preload/**'],
              message: 'main/ から preload/ へのimportは禁止です。',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/renderer/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@main/*', '@main/**'],
              message:
                'renderer/ から main/ へのimportは禁止です。window.api経由でIPC通信してください。',
            },
            {
              group: ['@preload/*', '@preload/**'],
              message:
                'renderer/ から preload/ へのimportは禁止です。window.api経由で通信してください。',
            },
            {
              group: ['electron'],
              message: 'renderer/ からelectronを直接importしないでください。',
            },
          ],
        },
      ],
    },
  },
  // --- import制約: renderer内の層間 ---
  {
    files: ['src/renderer/logic/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@renderer/components/*', '@renderer/components/**'],
              message:
                'logic/ から components/ へのimportは禁止です。pure functionはUIに依存してはいけません。',
            },
            {
              group: ['@renderer/stores/*', '@renderer/stores/**'],
              message:
                'logic/ から stores/ へのimportは禁止です。pure functionはストアに依存してはいけません。',
            },
            {
              group: ['@renderer/hooks/*', '@renderer/hooks/**'],
              message: 'logic/ から hooks/ へのimportは禁止です。',
            },
            {
              group: ['react', 'react-dom', 'react-dom/*'],
              message:
                'logic/ でReactをimportしないでください。pure functionはReactに依存してはいけません。',
            },
            {
              group: ['zustand', 'zustand/*', 'zustand/**'],
              message: 'logic/ でZustandをimportしないでください。',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/renderer/stores/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@renderer/components/*', '@renderer/components/**'],
              message: 'stores/ から components/ へのimportは禁止です。',
            },
            {
              group: ['@renderer/hooks/*', '@renderer/hooks/**'],
              message: 'stores/ から hooks/ へのimportは禁止です。',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/renderer/hooks/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@renderer/components/*', '@renderer/components/**'],
              message: 'hooks/ から components/ へのimportは禁止です。',
            },
          ],
        },
      ],
    },
  },
  {
    ignores: ['out/', 'dist/', 'release/', 'node_modules/', 'coverage/'],
  },
)
