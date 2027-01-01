import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    lib: {
      entry: './src/index.ts',
      // The module is for bundlers and `import` from a CDN, the other one for a
      // plain `<script>` tag, where it is the `Feedspring` global.
      formats: ['es', 'iife'],
      name: 'Feedspring',
      fileName: (format) => (format === 'es' ? 'index.js' : 'feedspring.js'),
    },
  },
})
