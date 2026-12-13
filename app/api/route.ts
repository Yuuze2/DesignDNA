import fs from 'node:fs'
import path from 'node:path'
import { run } from '../../collector/store.mjs'
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
function local(r: Request) {
  const h = r.headers.get('host') || ''
  return (
    /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(h) &&
    (!r.headers.get('origin') || r.headers.get('origin') === 'http://' + h) &&
    !['cross-site', 'same-site'].includes(r.headers.get('sec-fetch-site') || '')
  )
}
const reply = (v: unknown, status = 200) =>
  Response.json(v, { status, headers: { 'Cache-Control': 'no-store' } })
export async function GET(req: Request) {
  if (!local(req)) return reply({ error: '仅本机可访问' }, 403)
  const q = new URL(req.url).searchParams,
    id = q.get('id'),
    type = q.get('type') || 'desktop'
  if (!id) return reply(await run({ op: 'list' }))
  if (!/^[a-z0-9-]+$/.test(id) || !['desktop', 'mobile', 'cover', 'preview'].includes(type))
    return reply({}, 404)
  const dir = path.join(process.env.DNA_HOME || process.cwd(), 'library', id)
  const file = type === 'preview' ? dir + '/preview.html' : dir + '/screenshots/' + type + '.webp'
  if (!fs.existsSync(file)) return reply({}, 404)
  return new Response(fs.readFileSync(file), {
    headers: {
      'content-type': type === 'preview' ? 'text/html; charset=utf-8' : 'image/webp',
      'Content-Security-Policy':
        "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'self'; sandbox",
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
let busy = false
export async function POST(req: Request) {
  if (!local(req) || req.headers.get('content-type') !== 'application/json')
    return reply({ error: '无效请求' }, 403)
  try {
    const raw = await req.text()
    if (raw.length > 6000) throw Error('内容过长')
    const o = JSON.parse(raw)
    if (!['add', 'pref', 'mix', 'save', 'delete'].includes(o.op)) throw Error('无效操作')
    if (o.op === 'add') {
      if (busy) throw Error('已有采集任务，请稍候')
      busy = true
      try {
        return reply(await run(o))
      } finally {
        busy = false
      }
    }
    return reply(await run(o))
  } catch (e) {
    return reply({ error: e instanceof Error ? e.message : '操作失败' }, 400)
  }
}
