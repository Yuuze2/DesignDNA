import { chromium } from 'playwright'
import sharp from 'sharp'
import ip from 'ipaddr.js'
import { lookup } from 'node:dns/promises'
import fs from 'node:fs'
import path from 'node:path'
export const root = path.resolve(process.env.DNA_HOME || process.cwd())
export const browser = () =>
  chromium.launch(
    fs.existsSync(chromium.executablePath()) ? { channel: 'chromium' } : { channel: 'chrome' },
  )
export const save = (file, obj) => {
  const tmp = file + '.' + crypto.randomUUID()
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2) + '\n')
  fs.renameSync(tmp, file)
}
export async function check(raw) {
  const u = new URL(raw)
  const host = u.hostname.replace(/^\[|\]$/g, '')
  if (
    !['https:', 'http:'].includes(u.protocol) ||
    u.port ||
    u.username ||
    u.password ||
    !host.includes('.') ||
    host.endsWith('.local')
  )
    throw Error('仅接受公开网页的标准 HTTP(S) 地址')
  const all = await lookup(host, { all: true })
  if (!all.length || all.some(({ address }) => ip.process(address).range() !== 'unicast'))
    throw Error('请使用公网网址')
  return u.href
}
function measure() {
  const visible = (e) => {
    const r = e.getBoundingClientRect(),
      s = getComputedStyle(e)
    return (
      r.width > 2 &&
      r.height > 2 &&
      r.y < innerHeight * 4 &&
      r.bottom > 0 &&
      s.visibility === 'visible' &&
      +s.opacity > 0
    )
  }
  const nodes = [
    ...document.querySelectorAll(
      'body,nav,header,main,section,article,a,button,h1,h2,h3,p,div,span,li,img',
    ),
  ]
    .slice(0, 3500)
    .filter(visible)
  const pick = (sel) => nodes.find((e) => e.matches(sel))
  function props(e) {
    if (!e) return null
    const s = getComputedStyle(e),
      r = e.getBoundingClientRect()
    return {
      tag: e.tagName.toLowerCase(),
      box: [r.x, r.y, r.width, r.height].map(Math.round),
      ...Object.fromEntries(
        'color backgroundColor backgroundImage fontFamily fontSize fontWeight lineHeight letterSpacing textAlign display position maxWidth padding margin gap gridTemplateColumns border borderRadius boxShadow opacity transition animationName animationDuration transform'
          .split(' ')
          .map((k) => [k, s[k].includes('url(') ? 'image' : s[k].slice(0, 240)]),
      ),
    }
  }
  const styles = nodes.map((e) => getComputedStyle(e))
  function counts(k) {
    const map = new Map()
    for (const s of styles) {
      let v = s[k]
      if (v && v !== 'rgba(0, 0, 0, 0)' && v !== 'none' && v !== 'normal' && v !== '0px')
        map.set(v, (map.get(v) || 0) + 1)
    }
    return [...map].sort((a, b) => b[1] - a[1]).slice(0, 10)
  }
  const hero = pick('h1,h2') || pick('section,main')
  const btn = pick('a[class*="Button"],a[class*="button"],button,[role=button]') || pick('a')
  const areas = new Set()
  nodes
    .filter(
      (e) =>
        e.matches('img,button,h1,h2,h3,p,a') ||
        (e.firstChild?.nodeType === 3 && e.firstChild.textContent.trim()),
    )
    .forEach((e) => {
      let r = e.getBoundingClientRect()
      for (let x = Math.max(0, Math.floor(r.left / 12)); x < Math.min(r.right, innerWidth) / 12; x++)
        for (let y = Math.max(0, Math.floor(r.top / 12)); y < Math.min(r.bottom, innerHeight) / 12; y++)
          areas.add(x + ',' + y)
    })
  return {
    title: document.title,
    count: nodes.length,
    viewport: [innerWidth, innerHeight],
    estimatedFreeRatio: +(
      1 -
      areas.size / (Math.ceil(innerWidth / 12) * Math.ceil(innerHeight / 12))
    ).toFixed(3),
    components: {
      body: props(document.body),
      navbar: props(pick('nav,header,[role=navigation]')),
      hero: props(hero),
      button: props(btn),
      card: props(pick('article,[class*=card i],[class*=tile i]')),
      container: props(pick('main,section')),
      grid: props(nodes.find((_, i) => styles[i].display === 'grid')),
      text: props(pick('p')),
    },
    stats: Object.fromEntries(
      'color backgroundColor fontSize fontFamily gap padding borderRadius transition animationName'
        .split(' ')
        .map((k) => [k, counts(k)]),
    ),
  }
}
export async function capture(b, url, dir, mode) {
  const mobile = mode === 'mobile'
  const ctx = await b.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    isMobile: mobile,
    hasTouch: mobile,
    locale: 'en-US',
    serviceWorkers: 'block',
    acceptDownloads: false,
  })
  const checked = new Map()
  await ctx.route('**/*', async (route) => {
    try {
      const req = route.request(),
        u = new URL(req.url())
      if (
        !['GET', 'HEAD', 'OPTIONS', 'POST'].includes(req.method()) ||
        (req.resourceType() === 'media' && !url.includes('fortiche'))
      )
        return await route.abort()
      if (!checked.has(u.origin)) checked.set(u.origin, check(u.href))
      await checked.get(u.origin)
      if (
        new URL(url).hostname === 'forticheprod.com' &&
        u.hostname === 'fortiche.b-cdn.net' &&
        u.pathname.startsWith('/wp-')
      ) {
        u.hostname = 'forticheprod.com'
        return await route.continue({ url: u.href })
      }
      return await route.continue()
    } catch {
      await route.abort().catch(() => {})
    }
  })
  await ctx.routeWebSocket(/.*/, (ws) => ws.close())
  const p = await ctx.newPage()
  p.setDefaultTimeout(6000)
  const end = setTimeout(() => ctx.close().catch(() => {}), 85000)
  try {
    const resp = await p.goto(url, { waitUntil: 'commit', timeout: 24500 })
    if (!resp?.ok()) throw Error('HTTP ' + resp?.status())
    await p.waitForLoadState('domcontentloaded', { timeout: 13500 }).catch(() => {})
    await p.waitForTimeout(3400)
    if (/airbnb|figma|fortiche|nothing.tech|aesop/.test(url)) {
      await p.waitForTimeout(8100)
      if (url.includes('nothing.tech'))
        await p
          .getByText(/stay in united kingdom/i)
          .first()
          .click({ timeout: 1300 })
          .catch(() => {})
      if (url.includes('figma'))
        await p
          .getByRole('button', { name: /close/i })
          .last()
          .click({ timeout: 1000 })
          .catch(() => {})
    }
    const reject = p
      .getByRole('button', {
        name: /^(Reject all|Decline all|Reject non-essential|Only necessary|Continue without accepting)$/i,
      })
      .first()
    if (await reject.isVisible()) await reject.click({ timeout: 900 }).catch(() => {})
    await p.waitForTimeout(1200)
    if (url.includes('airbnb.com')) {
      await p
        .getByRole('button', { name: 'Got it', exact: true })
        .click({ timeout: 2000 })
        .catch(() => {})
      await p.waitForTimeout(7500)
    }
    const hidden = await p.evaluate(() => {
      const patterns = {
        'nothing.tech': /are you in the right place/i,
        'aesop.com.cn': /我已知悉|我已知晓|我已知道/,
        'figma.com': /this website uses cookies/i,
        'forticheprod.com': /to provide the best experiences/i,
      }
      const test = Object.entries(patterns).find(([h]) => location.hostname.endsWith(h))?.[1]
      if (!test) return []
      const tags = []
      for (let node of [...document.querySelectorAll('body *')].reverse()) {
        const s = getComputedStyle(node)
        if (s.position !== 'fixed' && s.position !== 'absolute') continue
        if (!node.getBoundingClientRect().width) continue
        if (
          (test.test(node.innerText || '') && node.innerText.length < 1500) ||
          (/backdrop|mask|overlay/i.test(node.className) &&
            !node.innerText?.trim() &&
            s.position === 'fixed')
        ) {
          tags.push(node.tagName + '.' + String(node.className).slice(0, 65))
          node.style.setProperty('display', 'none', 'important')
        }
      }
      return tags
    })
    if (url.includes('aesop.com.cn'))
      await p.evaluate(() => document.querySelector('h2')?.scrollIntoView({ block: 'start' }))
    await p.waitForTimeout(500)
    const data = await p.evaluate(measure)
    data.hiddenOverlays = hidden
    data.initialScrollY = await p.evaluate(() => scrollY)
    if (
      data.count < 4 ||
      /just a moment|access denied|captcha|robot check|verify you are human|attention required/i.test(
        data.title,
      )
    )
      throw Error('页面不可用 ' + data.title)
    const buf = await p.screenshot({ timeout: 19000, animations: 'allow' })
    const img = sharp(buf)
    if ((await img.stats()).channels.slice(0, 3).every((c) => c.stdev < 3)) throw Error('空白截图')
    const probe = () =>
      p.evaluate(() => {
        let e = document.querySelector('header a,nav a,button,a[href]')
        if (!e) return null
        let s = getComputedStyle(e),
          r = e.getBoundingClientRect()
        return [
          r.x,
          r.y,
          r.width,
          r.height,
          s.color,
          s.backgroundColor,
          s.opacity,
          s.transform,
          s.transition,
          s.boxShadow,
        ]
      })
    const before = await probe()
    if (before) {
      await p.mouse.move(Math.max(1, before[0] + before[2] / 2), Math.max(1, before[1] + before[3] / 2))
      await p.waitForTimeout(320)
    }
    const hover = await probe()
    await p.mouse.move(1, 1)
    await p.mouse.wheel(0, 530)
    await p.waitForTimeout(650)
    const result = {
      ...data,
      assetFallback: url.includes('forticheprod.com')
        ? 'fortiche.b-cdn.net/wp-* → forticheprod.com/wp-*'
        : null,
      source: p.url().split(/[?#]/)[0],
      at: new Date().toISOString(),
      interaction: {
        before,
        hover,
        scrollY: await p.evaluate(() => scrollY),
        afterScroll: await probe(),
      },
    }
    fs.mkdirSync(dir + '/screenshots', { recursive: true })
    await img.webp({ quality: 86 }).toFile(dir + '/screenshots/' + mode + '.webp')
    save(dir + '/' + mode + '.json', result)
    return result
  } finally {
    clearTimeout(end)
    await ctx.close().catch(() => {})
  }
}
export async function collect(url, dir, modes = ['desktop', 'mobile']) {
  await check(url)
  const b = await browser()
  try {
    const reports = {}
    for (const mode of modes) {
      try {
        const d = await capture(b, url, dir, mode)
        reports[mode] = d.title
      } catch (e) {
        reports[mode] = { error: e.message.slice(0, 240) }
      }
    }
    return reports
  } finally {
    await b.close()
  }
}
