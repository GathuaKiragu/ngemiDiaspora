import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

const defaultApiTarget = 'https://api.ngemifinance.com'

export default defineConfig(({ mode }) => {
  const { NGEMI_API_TARGET } = loadEnv(mode, process.cwd(), 'NGEMI_')
  const proxy = {
    '/api': {
      target: NGEMI_API_TARGET || defaultApiTarget,
      changeOrigin: true,
    },
  }

  return {
    plugins: [vue(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: { proxy },
    preview: { proxy },
  }
})
