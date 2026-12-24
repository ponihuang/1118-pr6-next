import { readdirSync } from 'node:fs'
import js from '@eslint/js'
import ts from 'typescript-eslint'
import vue from 'eslint-plugin-vue'

const features = readdirSync('src/features', { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
function boundary(files, patterns) {
  return {
    files: [files],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: patterns, message: '请通过功能入口协作，避免访问其他模块的内部实现。' },
            { group: ['axios', 'axios/*'], message: '请使用 shared/api 中的请求函数。' },
          ],
        },
      ],
      'no-restricted-globals': ['error', 'fetch', 'XMLHttpRequest'],
    },
  }
}

export default ts.config(
  { ignores: ['dist/**', 'test-results/**', 'playwright-report/**'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...vue.configs['flat/essential'],
  {
    files: ['**/*.vue'],
    languageOptions: {
      globals: { window: 'readonly', AbortController: 'readonly', performance: 'readonly' },
      parserOptions: { parser: ts.parser },
    },
  },
  { files: ['src/**/*.{ts,vue}'], rules: { 'no-console': 'error' } },
  boundary('src/app/**/*.{vue,ts}', ['@/features/*/*', '**/features/*/*']),
  {
    ...boundary('src/shared/**/*.{vue,ts}', [
      '@/features/**',
      '@/app/**',
      '**/features/**',
      '**/app/**',
    ]),
    ignores: ['src/shared/api/client.ts'],
  },
  ...features.map((name) =>
    boundary('src/features/' + name + '/**/*.{ts,vue}', [
      '@/app/**',
      '**/app/**',
      '@/features/**',
      '**/features/**',
      ...features.filter((other) => other !== name).map((other) => '**/' + other + '/**'),
    ]),
  ),
)
