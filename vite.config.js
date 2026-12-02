import { defineConfig, searchForWorkspaceRoot } from 'vite'
import localMedia from './scripts/local-media.mjs'

export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? './' : '/',
  plugins: mode === 'pages' ? [] : [localMedia()],
  server: {
    fs: {
      allow: [searchForWorkspaceRoot(process.cwd())],
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/private-media/**', '**/*.mp4'],
    },
  },
}))
