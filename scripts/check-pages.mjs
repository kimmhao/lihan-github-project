import { readdirSync } from 'node:fs'

const files = readdirSync('dist/pages', { recursive: true })
if (files.some(file => /\.mp4$/i.test(file))) {
  throw new Error('GitHub Pages output contains a private video.')
}
