import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { imgVersions } from './scripts/img-versions.mjs'

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  define: { __IMG_VERSIONS__: JSON.stringify(imgVersions()) },
  build: isSsrBuild
    ? {}
    : {
        rollupOptions: {
          // project.html is the template scripts/prerender.mjs fills once per project page
          input: { index: resolve('index.html'), project: resolve('project.html') },
        },
      },
}))
