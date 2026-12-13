import assert from 'node:assert/strict'
import { browser, check, root } from '../collector/capture.mjs'
import { execFileSync, spawn } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { once } from 'node:events'
import fs from 'node:fs'
import os from 'node:os'
import { examine } from './audit.mjs'
const tmp = fs.mkdtempSync(os.tmpdir() + '/dna-check-')
const work = tmp + '/new-project'
fs.mkdirSync(work)

const env = { ...process.env, DNA_HOME: tmp, NEXT_TELEMETRY_DISABLED: '1' }
const cli = (...args) =>
  JSON.parse(
    execFileSync(process.execPath, [root + '/scripts/dna.mjs', ...args], {
      env,
      cwd: work,
      encoding: 'utf8',
    }),
  )
const port = process.env.TEST_PORT || '4389'
const home = 'http://127.0.0.1:' + port
let server
const start = async () => {
  server = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', port],
    { env, stdio: 'inherit' },
  )
  for (let i = 0; i < 70; i++) {
    if (server.exitCode !== null) throw Error('server stopped')
    await new Promise((r) => setTimeout(r, 180))
    if (
      await fetch(home + '/api')
        .then((r) => r.ok)
        .catch(() => false)
    )
      return
  }
  throw Error('启动超时')
}
async function stop() {
  if (server && server.exitCode === null && !server.signalCode) {
    let closed = once(server, 'exit')
    server.kill('SIGTERM')
    await closed
  }
}
const b = await browser()
try {
  console.log(tmp)
  for (const url of [
    'http://localhost/',
    'http://127.0.0.1',
    'http://[::1]',
    'file:///tmp',
    'http://169.254.169.254',
  ])
    await assert.rejects(check(url))
  assert.equal(cli('init').added, 12)
  assert.equal(cli('init').added, 0)
  const { items } = cli('list')
  assert(items.length >= 12)
  for (const it of items.filter((x) => x.order < 12)) {
    assert.deepEqual(it.modes, [])
    assert(it.cover)
    for (const f of [
      'DESIGN.md',
      'tokens.json',
      'theme.css',
      'preview.html',
      'motion.md',
      'components/navbar.md',
      'components/button.md',
      'components/card.md',
      'components/hero.md',
      'screenshots/cover.webp',
    ])
      assert(fs.existsSync(tmp + '/library/' + it.id + '/' + f))
  }
  await start()
  let p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  p.setDefaultTimeout(6000)
  p.on('pageerror', (e) => console.log('pageerror', e.message))
  const click = (name) => p.getByRole('button', { name, exact: true }).last().click()
  const checkUI = async () => {
    await p.waitForTimeout(280)
    assert(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          [...document.querySelectorAll('.dialog,.stage,.inspector')].every(
            (n) => n.scrollWidth <= n.clientWidth + 1,
          ),
      ),
    )
  }
  await p.goto(home)
  await p.waitForSelector('.art')
  await click('收藏 Linear')
  await p.locator('.heart.love').first().waitFor()
  await click('查看 Apple')
  await click('布局与留白')
  await p.getByPlaceholder('喜欢的细节或使用场景').fill('测试留白')
  await p.getByPlaceholder('以后避免使用的元素').fill('过密')
  await click('保存偏好')
  await p.getByText('个人偏好已保存').waitFor()
  await click('网站实拍')
  await click('移动端')
  await p.getByText(/未获取该尺寸的截图/).waitFor()
  await click('桌面端')
  await click('原创样页')
  await click('关闭')
  await click('对比')
  await p.frameLocator('iframe').first().locator('h1').waitFor()
  await checkUI()
  await click('关闭')
  await click('组合风格')
  await p.getByLabel('配色', { exact: true }).selectOption('linear')
  await p.getByLabel('按钮', { exact: true }).selectOption('stripe')
  await p.waitForTimeout(400)
  const action = p.frameLocator('iframe').locator('.action')
  assert.equal(await action.evaluate((x) => getComputedStyle(x).borderRadius), '4px')
  assert.equal(
    await p
      .frameLocator('iframe')
      .locator('body')
      .evaluate((x) => getComputedStyle(x).backgroundColor),
    'rgb(8, 9, 10)',
  )
  await p.getByPlaceholder('组合名称').fill('夜航')
  await click('保存为新组合')
  await p.locator('.recipe').waitFor()
  console.log('收藏、评价、部分偏好、对比、组合 ✓')
  await stop()
  await start()
  await p.reload()
  await p.locator('.heart.love').first().waitFor()
  assert.equal(cli('show', 'apple').preference.note, '测试留白')
  assert.equal(cli('show', 'apple').preference.avoid, '过密')
  assert.deepEqual(cli('show', 'apple').preference.parts, ['layout'])
  assert.equal(cli('search', 'Linear')[0].preference.favorite, true)
  assert.equal(cli('plans')[0].name, '夜航')
  const combo = cli('recipe', cli('plans')[0].id, 'mixed')
  assert.equal(combo.tokens.button, 4)
  assert.equal(combo.tokens.layout.space, 12)
  console.log('重启、独立目录读取和导出 ✓')
  for (let width of [1440, 768, 390]) {
    await p.setViewportSize({ width, height: 900 })
    await checkUI()
    await click('查看 Linear')
    await checkUI()
    await click('移动端')
    await checkUI()
    await click('桌面端')
    await click('关闭')
    await click('组合风格')
    await checkUI()
    await click('关闭')
  }
  console.log('三档图库及弹窗布局 ✓')
  await p.setViewportSize({ width: 1440, height: 900 })
  if (process.env.TEST_URL) {
    await click('收藏网站')
    await p.locator('input[type=url]').fill(process.env.TEST_URL)
    await click('添加到图库')
    await p
      .locator('.detail,body:has(.add:not(:has(button:disabled))) [role=status]')
      .first()
      .waitFor({ timeout: 185000 })
      .catch(async (e) => {
        console.log(
          await p
            .locator('body')
            .innerText()
            .then((x) => x.slice(-490)),
        )
        throw e
      })
    if (!(await p.locator('.detail').count())) throw Error(await p.locator('[role=status]').innerText())
    await click('关闭')
    await p.locator('#search').fill(new URL(process.env.TEST_URL).hostname.replace(/^www\./, ''))
    await p.locator('.art').first().waitFor()
    await p.locator('.art').first().click()
    await click('原创样页')
    await p.frameLocator('iframe').first().locator('h1').waitFor()
    console.log('新增网站并检索、预览 ✓')
  }
  await stop()
  const previews = items
    .filter((x) => x.order < 12)
    .map((x) => [x.id, tmp + '/library/' + x.id + '/preview.html'])
  previews.push(['mixed', combo.dest + '/preview.html'])
  const fails = []
  for (const [id, f] of previews) {
    for (const width of [1440, 768, 390]) {
      const r = await examine(p, pathToFileURL(f).href, width)
      if (r.errors)
        fails.push({ id, width, overflow: r.scrollOverflow, overlap: r.overlap, dead: r.dead })
      if (['apple', 'linear', 'fortiche', 'mixed'].includes(id) && width === 1440)
        await p.screenshot({ path: tmp + '/' + id + '.png' })
      await p.locator('a.action').click()
      await p.locator('summary').click()
      assert(await p.locator('details').evaluate((d) => d.open))
    }
  }
  assert.deepEqual(fails, [])
  console.log('全部样页及混合页共 39 个尺寸检查与交互 ✓')
} finally {
  await b.close()
  await stop()
}
