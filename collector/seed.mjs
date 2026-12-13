import { browser, capture, root, save } from './capture.mjs'
import fs from 'node:fs'
const urls = {
  apple: 'www.apple.com',
  linear: 'linear.app',
  stripe: 'stripe.com',
  vercel: 'vercel.com',
  fortiche: 'forticheprod.com',
  notion: 'www.notion.com',
  airbnb: 'www.airbnb.com',
  figma: 'www.figma.com',
  github: 'github.com',
  aesop: 'www.aesop.com/us/',
  nothing: 'nothing.tech',
  sspai: 'sspai.com',
}
const b = await browser()
const q = []
for (let [id, host] of Object.entries(urls)) {
  const dir = root + '/library/' + id
  fs.mkdirSync(dir, { recursive: true })
  if (process.argv[2] && process.argv[2] !== id) continue
  for (let mode of ['desktop', 'mobile']) {
    if (!process.argv[2] && fs.existsSync(dir + '/' + mode + '.json')) continue
    q.push({ dir, mode, url: process.argv[3] || 'https://' + host, id })
  }
}
async function work() {
  while (q.length) {
    const { dir, mode, url, id } = q.shift()
    const log = dir + '/' + mode + '-attempts.json'
    let status
    try {
      let d = await capture(b, url, dir, mode)
      status = [d.title, d.count]
    } catch (e) {
      status = { error: e.message.slice(0, 260) }
    }
    console.log(id, mode, status)
    save(log, [
      ...(fs.existsSync(log) ? JSON.parse(fs.readFileSync(log)) : []),
      { url, at: new Date().toISOString(), status },
    ])
  }
}
try {
  await Promise.all(Array.from({ length: 4 }, work))
} finally {
  await b.close()
}
