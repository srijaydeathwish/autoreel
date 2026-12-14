import { defineNuxtConfig } from 'nuxt/config'
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: [
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxt/image',
    'shadcn-nuxt',
    '@nuxtjs/color-mode',
    'motion-v/nuxt'
  ],
  css: ['~/assets/css/tailwind.css', 'plyr/dist/plyr.css'],
  vite: {
    server: {
      allowedHosts: ['.ngrok-free.app']
    },
    plugins: [
      tailwindcss(),
    ],
  },
  shadcn: {
    prefix: '',
    componentDir: './components/ui'
  },
  colorMode: {
    classSuffix: ''
  },
  nitro: {
    preset: 'node-server'
  },
  fonts: {
    providers: {
      fontshare: false
    },
    families: [
      {
        name: 'DM Sans',
        provider: 'google',
        weights: ['400', '500', '600', '700', '800', '900'],
      },
      {
        name: 'Playfair Display',
        provider: 'google',
        weights: ['400'],
      },
    ],
  }
})
