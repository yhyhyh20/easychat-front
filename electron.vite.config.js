import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()]
  },
  preload: {
    plugins: [externalizeDepsPlugin()]
  },
  renderer: {
    resolve: {
      alias: {
        '@': resolve('src/renderer/src')
      }
    },
    plugins: [vue()],
    server: {
      hmr: true,
      port: 4000,
      proxy: {
        "/api": {
          target: 'http://localhost:5050', // 后端地址
          changeOrigin: true,
          secure: false, // 允许不安全连接（开发环境）
          rewrite: (path) => path.replace(/^\/api/, '/api') // 修正路径重写
        },
        // 添加 WebSocket 代理
        "/ws": {
          target: 'http://localhost:5050',
          changeOrigin: true,
          ws: true,
          rewrite: (path) => path.replace(/^\/ws/, '')
        }
      }
    }
  }
})