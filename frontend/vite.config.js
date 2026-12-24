import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * GitHub Pages cannot send security headers, so the built page carries its own rules: scripts only from this site,
 * and data only to and from the backend. Not used by "npm run dev", which needs inline scripts.
 */
const pageRules = (apiUrl) => ({
  name: 'page-rules',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      injectTo: 'head-prepend',
      attrs: {
        'http-equiv': 'Content-Security-Policy',
        content: [
          "default-src 'self'",
          "script-src 'self'",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob:",
          "font-src 'self' data:",
          `connect-src 'self' ${apiUrl ? new URL(apiUrl).origin : 'http://localhost:8083'}`,
          "object-src 'none'",
          "base-uri 'none'",
          "form-action 'self'",
        ].join('; '),
      },
    },
    { tag: 'meta', injectTo: 'head-prepend', attrs: { name: 'referrer', content: 'no-referrer' } },
  ],
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), pageRules(loadEnv(mode, import.meta.dirname, 'VITE_').VITE_API_URL?.trim())],
  base: '/Student_Placement_Management/',
}))

