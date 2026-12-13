import { browser, root } from '../collector/capture.mjs'
import { state } from '../collector/store.mjs'
import sharp from 'sharp'
import { pathToFileURL } from 'node:url'
const b = await browser()
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
  for (const x of state().items) {
    const dir = root + '/library/' + x.id
    await p.goto(pathToFileURL(dir + '/preview.html').href)
    await sharp(await p.screenshot())
      .resize(940)
      .webp({ quality: 90 })
      .toFile(dir + '/screenshots/cover.webp')
  }
} finally {
  await b.close()
}
