import fs from 'node:fs'
import { browser, save } from '../collector/capture.mjs'
export async function examine(p, url, width) {
  await p.setViewportSize({ width, height: width === 390 ? 844 : 900 })
  await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 })
  await p.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => {})
  await p.evaluate(() => document.fonts.ready)
  const out = await p.evaluate(() => {
    const selector = 'button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button]'
    const visible = (e) => {
      const r = e.getBoundingClientRect(),
        s = getComputedStyle(e)
      return (
        r.width > 1 &&
        r.height > 1 &&
        s.display !== 'none' &&
        s.visibility !== 'hidden' &&
        Number(s.opacity) > 0
      )
    }
    const controls = [...document.querySelectorAll(selector)].filter(visible)
    const name = (e) =>
      (e.getAttribute('aria-label') || e.getAttribute('placeholder') || e.innerText || e.tagName).slice(
        0,
        36,
      )
    const overlap = [],
      overflow = [],
      unlabelled = [],
      dead = [],
      small = []
    for (const el of controls) {
      const r = el.getBoundingClientRect(),
        x = r.x + r.width / 2,
        y = r.y + r.height / 2
      if (
        x > 0 &&
        x < innerWidth &&
        y > 0 &&
        y < innerHeight &&
        !el.contains(document.elementFromPoint(x, y))
      )
        overlap.push(name(el))
      if (r.right > innerWidth + 2 || r.left < -2) overflow.push(name(el))
      if (
        !el.innerText?.trim() &&
        !el.getAttribute('aria-label') &&
        !el.title &&
        !el.placeholder &&
        !el.closest('label') &&
        !el.querySelector('img[alt]')
      )
        unlabelled.push(name(el))
      if (r.width < 24 || r.height < 20) small.push(name(el))
      if (el.hash && !document.getElementById(el.hash.slice(1)) && el.pathname === location.pathname)
        dead.push(name(el))
    }
    const text = [...document.querySelectorAll('h1,h2,p,button')]
      .filter(visible)
      .slice(0, 12)
      .map((e) => {
        const s = getComputedStyle(e),
          r = e.getBoundingClientRect()
        return [
          e.tagName,
          s.fontSize,
          s.fontWeight,
          s.lineHeight,
          s.color,
          Math.round(r.x),
          Math.round(r.y),
        ]
      })
    const root = document.querySelector('.dna') || document.body,
      s = getComputedStyle(root)
    return {
      width: innerWidth,
      scrollOverflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
      controls: controls.length,
      overlap,
      overflow,
      unlabelled,
      small,
      dead,
      text,
      background: s.backgroundColor,
      variables: Object.fromEntries(
        ['paper', 'ink', 'accent', 'space', 'btn', 'rad', 'speed', 'weight'].map((k) => [
          k,
          s.getPropertyValue('--' + k),
        ]),
      ),
    }
  })
  const a = p.locator('a.action:visible,button:visible').first()
  if (await a.count()) {
    const css = () =>
      a.evaluate((e) => {
        let s = getComputedStyle(e)
        return [s.color, s.backgroundColor, s.borderRadius, s.transform, s.transition]
      })
    out.before = await css()
    await a.hover({ timeout: 1000 }).catch(() => {})
    await p.waitForTimeout(400)
    out.after = await css()
    await p.mouse.move(1, 1)
    await p.evaluate(() => window.scrollTo(0, 0))
    await p.waitForTimeout(480)
  }
  out.errors =
    out.overlap.length + out.overflow.length + out.dead.length + Number(out.scrollOverflow > 1)
  return out
}
export async function audit(url, dir) {
  const u = new URL(url)
  if (
    !['file:', 'http:', 'https:'].includes(u.protocol) ||
    (u.protocol !== 'file:' && !['localhost', '127.0.0.1', '[::1]'].includes(u.hostname))
  )
    throw Error('请传入本地预览网址或 file URL')
  if (fs.existsSync(dir + '/report.json')) throw Error('请为新一轮选择新的检查目录')
  fs.mkdirSync(dir, { recursive: true })
  const b = await browser(),
    out = []
  try {
    for (const width of [1440, 768, 390]) {
      const p = await b.newPage()
      const errors = []
      p.on('pageerror', (e) => errors.push(e.message.slice(0, 160)))
      const d = await examine(p, url, width)
      await p.screenshot({
        path: dir + '/' + width + '.png',
        fullPage: true,
        animations: 'disabled',
        timeout: 10000,
      })
      out.push({ ...d, errors: d.errors + errors.length, jsErrors: errors })
      await p.close()
    }
    const result = { url, errors: out.reduce((a, b) => a + b.errors, 0), checks: out }
    save(dir + '/report.json', result)
    return { dir, errors: result.errors, views: out.map((x) => [x.width, x.errors, x.controls]) }
  } finally {
    await b.close()
  }
}
