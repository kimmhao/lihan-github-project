import { randomBytes } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { Readable } from 'node:stream'
import worker from '../worker/index.js'

export default function localMedia() {
  const mediaFile = name => new URL('../private-media/' + name, import.meta.url)
  const env = {
    MEDIA_SIGNING_KEY: randomBytes(32).toString('hex'),
    MEDIA: {
      async head(name) {
        const info = await stat(mediaFile(name)).catch(() => null)
        return info?.isFile() ? { size: info.size } : null
      },
      async get(name, { range }) {
        const bounds = range ? { start: range.offset, end: range.offset + range.length - 1 } : {}
        return { body: Readable.toWeb(createReadStream(mediaFile(name), bounds)) }
      },
    },
  }

  return {
    name: 'local-portfolio-media',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, 'http://127.0.0.1')
        if (!url.pathname.startsWith('/api/media/')) return next()

        if (req.socket.localAddress !== '127.0.0.1') {
          res.writeHead(403).end()
          return
        }

        const headers = new Headers(req.headers)
        headers.set('oai-authenticated-user-id', 'local-preview')
        const response = await worker.fetch(new Request(url, { method: req.method, headers }), env)
        res.writeHead(response.status, Object.fromEntries(response.headers))
        if (!response.body) return res.end()
        const source = Readable.fromWeb(response.body)
        source.on('error', error => res.destroy(error))
        res.on('close', () => source.destroy())
        source.pipe(res)
      })
    },
  }
}
