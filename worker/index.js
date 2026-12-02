const files = new Set([
  'hero-loop.mp4', 'showreel.mp4', 'zhaoci-episode-01-credit.mp4', 'school-full-credit.mp4',
  'invasion-v2-credit.mp4', 'rift-v2-credit.mp4', 'ashes-full-credit.mp4',
])
const ttl = 600
const encoder = new TextEncoder()
const privateHeaders = { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' }

function denied(status) {
  return new Response(null, { status, headers: privateHeaders })
}

function signedData(file, user, expiry) {
  return encoder.encode(JSON.stringify([file, user, expiry]))
}

function secretKey(secret, usages) {
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, usages)
}

function parseRange(value, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(value)
  if (!match || (!match[1] && !match[2])) return null
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end) return null
  return { offset: start, length: end - start + 1 }
}

async function stream(request, bucket, file) {
  const meta = await bucket.head(file)
  if (!meta) return denied(404)
  const headers = new Headers(privateHeaders)
  headers.set('Content-Type', 'video/mp4')
  headers.set('Accept-Ranges', 'bytes')
  headers.set('X-Content-Type-Options', 'nosniff')
  const requested = request.headers.get('Range')
  const range = requested ? parseRange(requested, meta.size) : undefined
  if (range === null) {
    headers.set('Content-Range', `bytes */${meta.size}`)
    return new Response(null, { status: 416, headers })
  }
  headers.set('Content-Length', String(range?.length ?? meta.size))
  if (range) headers.set('Content-Range', `bytes ${range.offset}-${range.offset + range.length - 1}/${meta.size}`)
  const status = range ? 206 : 200
  if (request.method === 'HEAD') return new Response(null, { status, headers })
  const object = await bucket.get(file, { range })
  return object ? new Response(object.body, { status, headers }) : denied(404)
}

async function handleMedia(request, env, url, action, file) {
  if (!files.has(file)) return denied(404)
  if (!env.MEDIA) return denied(503)

  // Sites dispatch supplies this identity only after its access-policy check.
  const user = request.headers.get('oai-authenticated-user-id')
  if (!user) return denied(401)
  if (!env.MEDIA_SIGNING_KEY) return denied(503)

  if (action === 'authorize') {
    if (request.method !== 'POST') return denied(405)
    if (request.headers.get('Sec-Fetch-Site') === 'cross-site') return denied(403)
    if (!await env.MEDIA.head(file)) return denied(404)
    const expiry = Math.floor(Date.now() / 1000) + ttl
    const key = await secretKey(env.MEDIA_SIGNING_KEY, ['sign'])
    const signature = new Uint8Array(await crypto.subtle.sign('HMAC', key, signedData(file, user, expiry)))
    const sig = Array.from(signature, byte => byte.toString(16).padStart(2, '0')).join('')
    return Response.json({
      url: `/api/media/play/${file}?expires=${expiry}&sig=${sig}`,
      expiresAt: expiry * 1000,
    }, { headers: privateHeaders })
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') return denied(405)
  const expiry = Number(url.searchParams.get('expires'))
  const signature = url.searchParams.get('sig') ?? ''
  const now = Math.floor(Date.now() / 1000)
  if (!Number.isSafeInteger(expiry) || expiry <= now || expiry > now + ttl || !/^[a-f0-9]{64}$/.test(signature)) return denied(403)
  const bytes = Uint8Array.from(signature.match(/../g), pair => Number.parseInt(pair, 16))
  const key = await secretKey(env.MEDIA_SIGNING_KEY, ['verify'])
  if (!await crypto.subtle.verify('HMAC', key, bytes, signedData(file, user, expiry))) return denied(403)
  return stream(request, env.MEDIA, file)
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const media = /^\/api\/media\/(authorize|play)\/([a-z0-9.-]+)$/.exec(url.pathname)
    if (media) {
      try {
        return await handleMedia(request, env, url, media[1], media[2])
      } catch (error) {
        console.error('Media storage request failed', media[1], error?.message)
        return denied(503)
      }
    }
    if (url.pathname.startsWith('/api/media/') || url.pathname.toLowerCase().endsWith('.mp4')) return denied(404)
    return env.ASSETS.fetch(request)
  },
}
