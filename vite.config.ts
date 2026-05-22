import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import Components from 'unplugin-vue-components/vite'
import { VantResolver } from '@vant/auto-import-resolver'

export default defineConfig({
  base: '/bookkeeping-app/',
  plugins: [
    vue(),
    Components({
      resolvers: [VantResolver()],
    }),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: '个人记账',
        short_name: '记账',
        description: '简洁好用的个人记账应用',
        theme_color: '#1677FF',
        background_color: '#F7F8FA',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: '/bookkeeping-app/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/bookkeeping-app/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
      },
    }),
  ],
  build: {
    outDir: 'dist',
  },
})
