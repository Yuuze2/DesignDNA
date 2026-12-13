import { browser, root } from './capture.mjs'
import { preview } from './render.mjs'
import sharp from 'sharp'
export async function cover(item) {
  const b = await browser()
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false })
    await p.route('**/*', (r) => r.abort())
    await p.setContent(preview(item))
    await sharp(await p.screenshot())
      .resize(940)
      .webp({ quality: 90 })
      .toFile(root + '/library/' + item.id + '/screenshots/cover.webp')
  } finally {
    await b.close()
  }
}
export function refine(item, o) {
  if (!o) throw Error('条目下缺少 editorial.json')
  const next = structuredClone(item)
  for (const k of ['name', 'category'])
    if (typeof o[k] === 'string' && o[k].trim()) next[k] = o[k].trim().slice(0, 60)
  if (Array.isArray(o.tags)) next.tags = o.tags.filter((x) => typeof x === 'string').slice(0, 14)
  for (const k of Object.keys(next.rules))
    if (typeof o.rules?.[k] === 'string') next.rules[k] = o.rules[k]
  const t = next.tokens,
    v = o.tokens || {}
  for (const k of ['motion', 'card', 'button']) if (v[k] !== undefined) t[k] = v[k]
  Object.assign(t.typography, v.typography)
  Object.assign(t.layout, v.layout)
  if (v.colors) t.colors = v.colors
  if (
    !Array.isArray(t.colors) ||
    t.colors.length !== 5 ||
    !t.colors.every((c) => /^#[a-f0-9]{6}$/i.test(c))
  )
    throw Error('需要五个 HEX 色值')
  if (
    !['left', 'reverse', 'split', 'center', 'poster'].includes(t.layout.mode) ||
    !/^[-\p{L}\d, "'_]{1,110}$/u.test(t.typography.font)
  )
    throw Error('请检查构图模式或字体列表')
  for (const [n, a, b] of [
    [t.typography.weight, 100, 1000],
    [t.layout.space, 1, 20],
    [t.motion, 0, 3000],
    [t.card, 0, 999],
    [t.button, 0, 999],
  ])
    if (!Number.isFinite(n) || n < a || n > b) throw Error('请检查字号权重、半径、动效及留白参数')
  next.kind = 'reviewed'
  return next
}
