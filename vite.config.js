import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build:preview` makes one self-contained HTML file for sharing.
export default defineConfig(({ mode }) => mode === 'preview'
  ? { plugins: [viteSingleFile()], build: { outDir: 'dist-preview', assetsInlineLimit: 1e8 } }
  : { base: './' })
