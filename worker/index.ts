import { projects } from '../src/content/works.ts'
import { isEmail, MAX_MESSAGE, MAX_NAME, MAX_TEXT } from '../src/lib/limits.ts'

/* Set MODERATION_KEY as a secret in the Cloudflare dashboard. */
type Env = {
  DB: D1Database
  POST_LIMIT: RateLimit
  KEY_LIMIT: RateLimit
  MODERATION_KEY?: string
}

/* Stops comments and messages from piling up while nobody is looking after them. */
const MAX_WAITING = 500
const MAX_MESSAGES = 1000

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

let isTableReady = false
async function prepare(db: D1Database) {
  if (isTableReady) return
  await db.batch([
    db.prepare(
      `CREATE TABLE IF NOT EXISTS comments (
        id TEXT PRIMARY KEY,
        project TEXT NOT NULL,
        name TEXT NOT NULL,
        text TEXT NOT NULL,
        created_at TEXT NOT NULL,
        is_approved INTEGER NOT NULL DEFAULT 0
      )`,
    ),
    db.prepare('CREATE INDEX IF NOT EXISTS comments_shown ON comments (is_approved, project, created_at)'),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        text TEXT NOT NULL,
        created_at TEXT NOT NULL
      )`,
    ),
  ])
  isTableReady = true
}

const digest = (value: string) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))

async function isOwner(request: Request, env: Env) {
  const given = request.headers.get('Authorization')?.replace(/^Bearer /, '') ?? ''
  if (!env.MODERATION_KEY || !given) return false
  return crypto.subtle.timingSafeEqual(await digest(given), await digest(env.MODERATION_KEY))
}

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return null
  if (Number(request.headers.get('Content-Length') ?? 0) > 20_000) return null
  try {
    const body: unknown = await request.json()
    return body && typeof body === 'object' ? (body as Record<string, unknown>) : null
  } catch {
    return null
  }
}

const FIELDS = 'id, project, name, text, created_at AS createdAt'

async function listShown(url: URL, env: Env) {
  const { results } = await env.DB.prepare(
    `SELECT ${FIELDS} FROM comments WHERE is_approved = 1 AND project = ? ORDER BY created_at LIMIT 500`,
  )
    .bind(url.searchParams.get('project') ?? '')
    .all()
  return json(results)
}

async function add(request: Request, env: Env) {
  const visitor = request.headers.get('CF-Connecting-IP') ?? 'unknown'
  if (!(await env.POST_LIMIT.limit({ key: visitor })).success) return json({ error: 'slow-down' }, 429)

  const body = await readBody(request)
  const text = typeof body?.text === 'string' ? body.text.trim() : ''
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const project = projects.find((p) => p.slug === body?.project)
  if (!project || !name || !text || name.length > MAX_NAME || text.length > MAX_TEXT) {
    return json({ error: 'invalid' }, 400)
  }
  /* A field people don't see. Programs that fill it in are told all is well. */
  if (body?.website) return json({ isWaiting: true }, 201)

  const waiting = await env.DB.prepare('SELECT COUNT(*) AS n FROM comments WHERE is_approved = 0').first<number>('n')
  if ((waiting ?? 0) >= MAX_WAITING) return json({ error: 'full' }, 503)

  await env.DB.prepare('INSERT INTO comments (id, project, name, text, created_at) VALUES (?, ?, ?, ?, ?)')
    .bind(crypto.randomUUID(), project.slug, name, text, new Date().toISOString())
    .run()
  return json({ isWaiting: true }, 201)
}

async function addMessage(request: Request, env: Env) {
  const visitor = request.headers.get('CF-Connecting-IP') ?? 'unknown'
  if (!(await env.POST_LIMIT.limit({ key: `message:${visitor}` })).success) return json({ error: 'slow-down' }, 429)

  const body = await readBody(request)
  const text = typeof body?.text === 'string' ? body.text.trim() : ''
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const email = typeof body?.email === 'string' ? body.email.trim() : ''
  if (!name || !text || !isEmail(email) || name.length > MAX_NAME || text.length > MAX_MESSAGE) {
    return json({ error: 'invalid' }, 400)
  }
  if (body?.website) return json({}, 201)

  const kept = await env.DB.prepare('SELECT COUNT(*) AS n FROM messages').first<number>('n')
  if ((kept ?? 0) >= MAX_MESSAGES) return json({ error: 'full' }, 503)

  await env.DB.prepare('INSERT INTO messages (id, name, email, text, created_at) VALUES (?, ?, ?, ?, ?)')
    .bind(crypto.randomUUID(), name, email, text, new Date().toISOString())
    .run()
  return json({}, 201)
}

async function moderate(request: Request, url: URL, env: Env) {
  const visitor = request.headers.get('CF-Connecting-IP') ?? 'unknown'
  if (!(await env.KEY_LIMIT.limit({ key: visitor })).success) return json({ error: 'slow-down' }, 429)
  if (!env.MODERATION_KEY) return json({ error: 'no-key-set' }, 503)
  if (!(await isOwner(request, env))) return json({ error: 'wrong-key' }, 401)

  const id = url.pathname.slice('/api/moderation/'.length)
  if (request.method === 'GET' && id === 'messages') {
    const { results } = await env.DB.prepare(
      'SELECT id, name, email, text, created_at AS createdAt FROM messages ORDER BY created_at DESC LIMIT 1000',
    ).all()
    return json(results)
  }
  if (request.method === 'DELETE' && id.startsWith('messages/')) {
    await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(id.slice('messages/'.length)).run()
    return json({})
  }
  if (request.method === 'GET' && !id) {
    const { results } = await env.DB.prepare(
      `SELECT ${FIELDS}, is_approved AS isApproved FROM comments ORDER BY is_approved, created_at DESC LIMIT 1000`,
    ).all()
    return json(results.map((row) => ({ ...row, isApproved: row.isApproved === 1 })))
  }
  if (request.method === 'PUT' && id) {
    await env.DB.prepare('UPDATE comments SET is_approved = 1 WHERE id = ?').bind(id).run()
    return json({})
  }
  if (request.method === 'DELETE' && id) {
    await env.DB.prepare('DELETE FROM comments WHERE id = ?').bind(id).run()
    return json({})
  }
  return json({ error: 'not-found' }, 404)
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    try {
      if (url.pathname === '/api/comments') {
        await prepare(env.DB)
        if (request.method === 'GET') return await listShown(url, env)
        if (request.method === 'POST') return await add(request, env)
      }
      if (url.pathname === '/api/messages' && request.method === 'POST') {
        await prepare(env.DB)
        return await addMessage(request, env)
      }
      if (url.pathname === '/api/moderation' || url.pathname.startsWith('/api/moderation/')) {
        await prepare(env.DB)
        return await moderate(request, url, env)
      }
      return json({ error: 'not-found' }, 404)
    } catch (error) {
      console.error(error)
      return json({ error: 'failed' }, 500)
    }
  },
} satisfies ExportedHandler<Env>
