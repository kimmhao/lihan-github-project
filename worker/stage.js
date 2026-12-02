import { copyFileSync, mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

function assertPrivateMedia(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) assertPrivateMedia(path)
    else if (/\.mp4$/i.test(entry.name)) throw new Error(`Video is in the static asset bundle: ${path}`)
  }
}

assertPrivateMedia('dist')
mkdirSync('dist/server', { recursive: true })
copyFileSync('worker/index.js', 'dist/server/index.js')
copyFileSync('worker/wrangler.json', 'dist/server/wrangler.json')
