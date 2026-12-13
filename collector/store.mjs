import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { root, collect, save } from './capture.mjs'
import { cover, refine } from './refine.mjs'
import { catalog, mix, fields } from './styles.mjs'
import { preview, theme } from './render.mjs'
const library = root + '/library',
  pref = root + '/preferences/user.json',
  recipes = root + '/combinations/saved.json'
for (const d of [library, path.dirname(pref), path.dirname(recipes)])
  fs.mkdirSync(d, { recursive: true })
export const read = (p, fallback = null) =>
  fs.existsSync(p) ? JSON.parse(fs.readFileSync(p)) : fallback
const write = (f, x) => fs.writeFileSync(f, x.trim() + '\n')
const modes = ['desktop', 'mobile']
function measured(d) {
  if (!d) return '未取得可用的页面样本'
  const h = d.components.hero
  return [
    d.source,
    d.viewport.join(' × '),
    d.count + ' 个可见元素样本',
    h
      ? `首个标题或内容区 ${h.fontSize} / ${h.lineHeight}，字重 ${h.fontWeight}，${h.fontFamily.split(',')[0]}`
      : '未定位标题',
    `常见间距 ${
      d.stats.gap
        .slice(0, 4)
        .map((x) => x[0])
        .join('、') || '未检测到'
    }`,
  ].join(' · ')
}
export function build(item, dir = library + '/' + item.id) {
  fs.mkdirSync(dir + '/components', { recursive: true })
  let [a, b] = modes.map((m) => read(dir + '/' + m + '.json'))
  const { rules: r, tokens: t } = item
  item.at ??= a?.at || b?.at || new Date().toISOString()
  item.modes = modes.filter((m) => fs.existsSync(dir + '/screenshots/' + m + '.webp'))
  item.cover = fs.existsSync(dir + '/screenshots/cover.webp')
  item.info = [a, b]
    .filter(Boolean)
    .map((d) => ({
      note: measured(d),
      url: d.source,
      hidden: d.hiddenOverlays?.length || 0,
      scroll: d.interaction.scrollY,
      assetFallback: d.assetFallback,
    }))
  const hero = `# ${item.name} · ${item.category}

${item.tags.join(' / ')}

## 构图与节奏
${r.hero}

## 复用建议
- 配色按背景、正文、强调、次要文字、表面排列。${t.colors.join(' · ')}
- 标题采用 ${t.typography.font}，字重 ${t.typography.weight}。窄屏优先减少字号并按语义断行。
- 构图 ${t.layout.mode}，建议宽屏边距 ${t.layout.space}vw，手机按 6vw 起步。双栏在 760px 以下转单栏。
- 导航 / ${r.navbar}
- 按钮 / ${r.button}，圆角 ${t.button}px
- 卡片 / ${r.card}，圆角 ${t.card}px
- 动效 / ${r.motion}
- 原创示例见 preview.html，theme.css 的选择器限定在 .dna 下。保留目标项目的品牌、中文字体后备和功能。

## 来源与测量
${item.kind === 'auto' ? '自动归纳初稿，待结合截图校准。' : '以上为迁移建议和原创样页参数。'}
${item.info.map((k) => '- ' + k.note + (k.hidden ? '。本地隐藏了 ' + k.hidden + ' 层浮窗或遮罩。' : '') + (k.assetFallback ? '。资源回源 ' + k.assetFallback : '')).join('\n')}
${item.id === 'fortiche' ? '如已安装 fortiche-style，可补读其 references/design-system.md。' : ''}
${item.sources ? '组合来源 ' + JSON.stringify(item.sources) : ''}
${a || b ? '原始 DOM 样式见 desktop.json 和 mobile.json。estimatedFreeRatio 使用文字、按钮和图像所在网格估算，背景图和画面内部留白需结合截图判断。组件通过选择器取首个匹配节点，可能是次级入口。' : ''}`
  write(dir + '/DESIGN.md', hero)
  write(dir + '/theme.css', theme(t))
  write(dir + '/preview.html', preview(item))
  save(dir + '/tokens.json', t)
  for (const key of ['navbar', 'hero', 'card', 'button']) {
    write(
      dir + '/components/' + key + '.md',
      `# ${item.name} · ${fields[key]}\n\n${r[key]}\n\n## 桌面和手机首个候选节点实测\n\n${[a, b].map((d) => (d?.components[key] ? '    ' + JSON.stringify(d.components[key]) : '未匹配')).join('\n\n')}`,
    )
  }
  write(
    dir + '/motion.md',
    `# 动效参考\n\n${r.motion} 建议交互时长 ${t.motion}ms，遵循 prefers-reduced-motion。\n\n## 指针与滚动实测\n\n依次记录第一个入口的 x、y、宽、高、前景、背景、透明度、变换、过渡、阴影。前后值相同表示该次探测未观察到差异。\n\n${[a, b].map((d) => (d ? '    ' + JSON.stringify(d.interaction) : '未采集')).join('\n\n')}`,
  )
  save(dir + '/metadata.json', item)
  return item
}
function infer(id, url, dir) {
  const d = read(dir + '/desktop.json') || read(dir + '/mobile.json')
  const c = d.components
  const valid = (x) => /^#[\da-f]{6}$/i.test(x)
  const hex = (x) =>
    x
      ?.match(/^rgb\((\d+), (\d+), (\d+)\)$/)
      ?.slice(1)
      .map((v) => Number(v).toString(16).padStart(2, '0'))
      .join('')
  const rgb = (x) => (valid('#' + hex(x)) ? '#' + hex(x) : null)
  const light = (x) =>
    parseInt(x.slice(1, 3), 16) * 0.3 +
    parseInt(x.slice(3, 5), 16) * 0.6 +
    parseInt(x.slice(5), 16) * 0.1
  const bg = rgb(c.container?.backgroundColor) || rgb(c.body.backgroundColor) || '#ffffff'
  const dark = light(bg) < 135,
    fg = rgb(c.hero?.color) || rgb(c.body.color) || bg
  const ink = Math.abs(light(fg) - light(bg)) < 105 ? (dark ? '#ffffff' : '#161616') : fg
  const accent =
    [
      c.button?.backgroundColor,
      ...d.stats.backgroundColor.map((x) => x[0]),
      ...d.stats.color.map((x) => x[0]),
    ]
      .map(rgb)
      .find((x) => x && Math.abs(light(x) - light(bg)) > 70 && x !== ink) || ink
  const font = c.hero?.fontFamily || c.body.fontFamily
  const weight = parseInt(c.hero?.fontWeight) || 600
  const center = c.hero?.textAlign === 'center'
  const delay = c.button?.transition.match(/([\d.]+)(ms|s)\b/)
  return {
    id,
    name: new URL(url).hostname.replace(/^www\./, ''),
    url,
    category: '新收录',
    kind: 'auto',
    order: 99,
    tags: [
      dark ? '暗色' : '浅色',
      center ? '居中' : '分栏',
      font.split(',')[0].replace(/["']/g, '').slice(0, 25),
    ],
    tokens: {
      colors: [bg, ink, accent, dark ? '#bcc2cc' : '#575961', dark ? '#222329' : '#f5f5f6'],
      typography: {
        font: /mono/i.test(font)
          ? 'monospace'
          : /georgia|times|songti/i.test(font)
            ? 'Georgia, serif'
            : 'system-ui, sans-serif',
        weight,
      },
      layout: {
        mode: center ? 'center' : 'split',
        space: Math.min(
          13,
          Math.max(5, Math.round((100 * (c.container?.box[0] || 0)) / d.viewport[0]) || 8),
        ),
      },
      motion: delay ? Math.min(900, Math.round(+delay[1] * (delay[2] === 's' ? 1000 : 1))) : 200,
      button: Math.min(99, parseInt(c.button?.borderRadius) || 0),
      card: Math.min(99, parseInt(c.card?.borderRadius) || 0),
    },
    rules: {
      hero: `以${center ? '居中' : '左对齐'}标题为起点，主次文字用字重和色阶区分。${c.hero ? '候选标题为 ' + c.hero.fontSize + '。' : ''}`,
      navbar: c.navbar
        ? `参考 ${c.navbar.box[3]}px 高导航，保留主要入口`
        : '保持单行，移动端折叠次要入口',
      button: '沿用主色，使用与正文对比清晰的操作标签',
      card: '内容边界和图片共享圆角',
      motion: '先验证原站交互记录，再采用轻量过渡。',
    },
  }
}
export function state() {
  const items = fs
    .readdirSync(library)
    .filter((x) => /^[a-z0-9-]+$/.test(x))
    .map((x) => read(library + '/' + x + '/metadata.json'))
    .filter(Boolean)
    .sort((a, b) => a.order - b.order || b.at.localeCompare(a.at))
  return { items, user: read(pref, {}), plans: read(recipes, []), fields }
}
function clean(v, max = 800) {
  return typeof v === 'string' ? v.trim().slice(0, max) : ''
}
export async function run(o) {
  const { items, user, plans } = state()
  const item = items.find((x) => x.id === o.id)
  switch (o.op) {
    case 'refine': {
      if (!item) throw Error('请检查条目 ID')
      const result = refine(item, read(library + '/' + item.id + '/editorial.json'))
      await cover(result)
      build(result)
      return { id: item.id, kind: result.kind }
    }
    case 'init': {
      let added = 0
      for (const it of catalog) {
        const dir = path.join(library, it.id)
        if (fs.existsSync(dir + '/metadata.json')) continue
        fs.mkdirSync(dir + '/screenshots', { recursive: true })
        const source = path.join(o.demoDir, it.id + '.webp')
        fs.copyFileSync(source, dir + '/screenshots/cover.webp')
        build(structuredClone(it))
        added++
      }
      return { added }
    }
    case 'seed':
      for (const it of catalog) build(it)
      return { count: catalog.length }
    case 'add': {
      const u = new URL(clean(o.url, 2000))
      u.hash = ''
      if (u.username || u.password) throw Error('请勿输入登录信息')
      for (let k of u.searchParams.keys())
        if (/token|key|session|password|auth|secret|signature/i.test(k))
          throw Error('请使用不带凭证的公开网址')
      const url = u.href,
        old = items.find((x) => x.url === url || x.info.some((i) => i.url === url))
      if (old && !o.refresh) return { id: old.id, exists: true }
      const id = old?.id || 'web-' + createHash('sha256').update(url).digest('hex').slice(0, 12)
      const dir = library + '/' + id
      const results = await collect(url, dir)
      fs.mkdirSync(dir, { recursive: true })
      save(dir + '/last-attempt.json', { url, at: new Date().toISOString(), results })
      if (Object.values(results).every((v) => v.error))
        throw Error('采集未成功。' + results.desktop.error)
      const next = old && old.kind !== 'auto' ? old : infer(id, url, dir)
      next.at = new Date().toISOString()
      next.lastAttempt = results
      next.url = url
      if (next.kind === 'auto')
        try {
          await cover(next)
        } catch {
          next.coverError = true
        }
      build(next, dir)
      return { id, results }
    }
    case 'pref': {
      if (!item) throw Error('找不到网站')
      const current = user[o.id] || {}
      const x = { ...current, ...o.data }
      user[o.id] = {
        favorite: x.favorite === true,
        parts: Object.keys(fields).filter((k) => Array.isArray(x.parts) && x.parts.includes(k)),
        note: clean(x.note),
        avoid: clean(x.avoid),
      }
      save(pref, user)
      return user[o.id]
    }
    case 'mix':
    case 'save':
    case 'export': {
      const existing = plans.find((p) => p.id === o.plan)
      const { base, parts = {}, name } = existing || o
      const result = mix(items, base, parts)
      if (o.op === 'mix') return { html: preview(result), tokens: result.tokens }
      if (o.op === 'export') {
        if (!o.dest || fs.existsSync(o.dest)) throw Error('请选择未使用的输出目录')
        build({ ...result, name: clean(name, 50) || result.name }, o.dest)
        save(
          o.dest + '/references.json',
          Object.fromEntries(
            [...new Set(Object.values(result.sources))].map((id) => {
              const it = items.find((i) => i.id === id)
              return [id, { url: it.url, sources: it.info, design: 'library/' + id + '/DESIGN.md' }]
            }),
          ),
        )
        return { dest: o.dest, tokens: result.tokens }
      }
      if (!clean(name, 50)) throw Error('请给组合命名')
      if (plans.some((p) => p.name === clean(name, 50))) throw Error('名称已存在，请换个名称')
      const entry = { id: crypto.randomUUID(), name: clean(name, 50), base, parts }
      save(recipes, [entry, ...plans])
      return entry
    }
    case 'delete':
      save(
        recipes,
        plans.filter((p) => p.id !== o.plan),
      )
      return { ok: true }
    case 'show':
      if (!item) throw Error('未找到')
      return { item, preference: user[o.id], dir: library + '/' + item.id }
    case 'search': {
      let terms = clean(o.query)
        .toLowerCase()
        .split(/[\s,，、]+/)
        .filter(Boolean)
      return items
        .map((x) => {
          const p = user[x.id] || {},
            words = [
              x.id,
              x.name,
              x.category,
              ...x.tags,
              ...Object.values(x.rules),
              p.note,
              ...(p.parts || []).map((k) => fields[k]),
            ]
              .filter(Boolean)
              .join(' ')
              .toLowerCase()
          const matches = terms.filter((t) => words.includes(t)).length
          return {
            id: x.id,
            name: x.name,
            tags: x.tags,
            preference: p,
            score: matches * 10 + (p.favorite ? 3 : 0) + (p.parts?.length ? 1 : 0),
            matches,
          }
        })
        .filter((x) => !terms.length || x.matches)
        .sort((a, b) => b.score - a.score)
    }
    case 'list':
      return state()
    default:
      throw Error('未定义操作')
  }
}
