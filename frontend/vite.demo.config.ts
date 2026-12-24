import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import { writeFileSync } from 'node:fs'
import vue from '@vitejs/plugin-vue'

const local = (file: string) => fileURLToPath(new URL(file, import.meta.url))
// 預覽使用獨立入口和記憶體資料，輸出到 preview/，不覆蓋正式的 dist/。
export default defineConfig({
  envDir: false,
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
    'import.meta.env.VITE_API_URL': JSON.stringify('/offline'),
  },
  resolve: {
    alias: [
      { find: '@/shared/api/browser', replacement: local('./tests/demo/browser.ts') },
      { find: '@', replacement: local('./src') },
    ],
  },
  build: {
    outDir: 'preview',
    lib: {
      entry: local('./tests/demo/main.ts'),
      formats: ['iife'],
      name: 'PR6Demo',
      fileName: () => 'demo.js',
      cssFileName: 'demo',
    },
    rolldownOptions: { output: { codeSplitting: false } },
  },
  plugins: [
    vue(),
    {
      name: 'standalone-preview',
      writeBundle(_, bundle) {
        const script = bundle['demo.js'],
          styles = bundle['demo.css']
        if (script?.type !== 'chunk' || styles?.type !== 'asset') throw new Error('Missing demo assets')
        const js = script.code.replace(/<\/script/gi, '<\\/script')
        const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
 <title>PR6 系统管理后台</title><style>${styles.source}</style></head><body><div id="app"></div><script>${js}</script></body></html>`
        writeFileSync(local('./preview/index.html'), html, 'utf8')
      },
    },
  ],
})
