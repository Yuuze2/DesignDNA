'use client'
import { useEffect, useState, useRef } from 'react'
import {
  Grid2X2,
  Heart,
  Clock3,
  Blocks,
  Blend,
  Search,
  Plus,
  Copy,
  Columns2,
  Monitor,
  Smartphone,
  X,
  ArrowUpRight,
  Check,
  ChevronRight,
  Menu,
  Trash2,
  FolderHeart,
  RefreshCw,
  LoaderCircle,
} from 'lucide-react'
type Item = {
  id: string
  name: string
  category: string
  tags: string[]
  url: string
  at: string
  kind: string
  cover: boolean
  modes: string[]
  info: { note: string; url: string; hidden: number; scroll: number; assetFallback?: string }[]
  rules: Record<string, string>
  tokens: {
    colors: string[]
    layout: { mode: string; space: number }
    button: number
    card: number
    typography: { font: string; weight: number }
    motion: number
  }
}
type Pref = { favorite?: boolean; parts?: string[]; note?: string; avoid?: string }
type Parts = Record<string, string>
type Plan = { id: string; name: string; base: string; parts: Parts }
type Data = { items: Item[]; user: Record<string, Pref>; plans: Plan[]; fields: Parts }
const home = '风格图库',
  fav = '我的收藏',
  recent = '最近添加',
  part = '组件收藏',
  plans = '风格组合'
const tint = ['#656177', '#b6afa2', '#ef6348', '#c4a460', '#6f9487', '#78a7d6']
const src = (id: string, type: string) => '/api?id=' + id + '&type=' + type
function Frame({ id, html, mobile = false }: { id?: string; html?: string; mobile?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [s, scale] = useState(0.3)
  const w = mobile ? 390 : 1280,
    h = mobile ? 844 : 800
  useEffect(() => {
    const el = ref.current!,
      ro = new ResizeObserver(() => scale(el.clientWidth / w))
    ro.observe(el)
    return () => ro.disconnect()
  }, [w])
  return (
    <div className={'frame ' + (mobile ? 'mobile' : '')} ref={ref} style={{ aspectRatio: w + '/' + h }}>
      <iframe
        title="Orbit 原创样页"
        sandbox=""
        src={id ? src(id, 'preview') : undefined}
        srcDoc={html}
        style={{ width: w, height: h, transform: 'scale(' + s + ')' }}
      />
    </div>
  )
}
function Palette({ item, labels = false }: { item: Item; labels?: boolean }) {
  return (
    <div className={'palette ' + (labels ? 'labels' : '')}>
      {item.tokens.colors.map((c, i) => (
        <span key={i} title={c}>
          <i style={{ background: c }} />
          {labels && c}
        </span>
      ))}
    </div>
  )
}
export default function Page() {
  const [data, set] = useState<Data>({ items: [], user: {}, plans: [], fields: {} })
  const { items, user, fields } = data
  const [section, go] = useState(home),
    [q, query] = useState(''),
    [menu, nav] = useState(false),
    [real, original] = useState(false),
    [mobile, phone] = useState(false)
  const [modal, open] = useState(''),
    [active, select] = useState(''),
    [draft, edit] = useState<Pref>({}),
    [url, enter] = useState(''),
    [busy, wait] = useState(false),
    [msg, say] = useState('')
  const [base, choose] = useState('apple'),
    [parts, compose] = useState<Parts>({}),
    [name, title] = useState(''),
    [html, render] = useState(''),
    [left, A] = useState('linear'),
    [right, B] = useState('apple')
  const [ready, loaded] = useState(false),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const it = items.find((x) => x.id === active)
  const find = (id: string) => items.find((x) => x.id === id)?.name || id
  function flash(t: string) {
    say(t)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => say(''), 3600)
  }
  async function load() {
    try {
      const res = await fetch('/api', { cache: 'no-store' })
      if (!res.ok) throw Error()
      const d = await res.json()
      set(d)
      loaded(true)
      return d as Data
    } catch {
      flash('无法读取审美库，请检查本地服务')
    }
  }
  async function post(o: object) {
    const res = await fetch('/api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(o),
    })
    const v = await res.json()
    if (!res.ok) throw Error(v.error || '操作失败')
    return v
  }
  async function change(o: object, done?: () => void) {
    try {
      await post(o)
      await load()
      done?.()
    } catch (e) {
      flash(String(e))
    }
  }
  useEffect(() => {
    load()
    const f = () => load()
    window.addEventListener('focus', f)
    return () => window.removeEventListener('focus', f)
  }, [])
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        open('')
        nav(false)
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k' && !modal) {
        e.preventDefault()
        document.getElementById('search')?.focus()
      }
    }
    document.addEventListener('keydown', fn)
    document.body.style.overflow = modal ? 'hidden' : ''
    return () => document.removeEventListener('keydown', fn)
  }, [modal])
  useEffect(() => {
    if (modal !== 'mix') return
    let active = true
    post({ op: 'mix', base, parts })
      .then((v) => {
        if (active) render(v.html)
      })
      .catch((e) => flash(String(e)))
    return () => {
      active = false
    }
  }, [modal, base, parts])
  const cats = Array.from(new Set(items.map((x) => x.category)))
  const starred = items.filter((x) => user[x.id]?.favorite),
    saved = items.filter((x) => user[x.id]?.parts?.length)
  let list =
    section === fav
      ? starred
      : section === part
        ? saved
        : section === recent
          ? [...items].sort((a, b) => b.at.localeCompare(a.at))
          : section === home
            ? items
            : items.filter((x) => x.category === section)
  const filter = (s: string) =>
    q
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((x) => s.toLowerCase().includes(x))
  list = list.filter((i) =>
    filter(
      [
        i.id,
        i.name,
        i.url,
        i.category,
        ...i.tags,
        ...Object.values(i.rules),
        user[i.id]?.note,
        ...(user[i.id]?.parts || []).map((k) => fields[k]),
      ].join(' '),
    ),
  )
  const recipes = data.plans.filter((p) => filter(p.name + ' ' + find(p.base)))
  const switchTo = (s: string) => {
    go(s)
    query('')
    nav(false)
  }
  const link = (s: string, icon: React.ReactNode, n?: number) => (
    <button
      key={s}
      className={'sideitem ' + (s === section ? 'selected' : '')}
      onClick={() => switchTo(s)}
    >
      {icon}
      {s}
      <small>{n}</small>
    </button>
  )
  const show = (i: Item) => {
    select(i.id)
    edit(user[i.id] || {})
    open('detail')
  }
  const copy = async (t: string) => {
    try {
      await navigator.clipboard.writeText('$design-dna ' + t)
      flash('已复制 Codex 指令')
    } catch {
      window.prompt('复制到 Codex', '$design-dna ' + t)
    }
  }
  const begin = (id = 'apple', p: Parts = {}, n = '') => {
    choose(id)
    compose(p)
    title(n)
    render('')
    open('mix')
  }
  const dropdown = (v: string, setV: (s: string) => void, label: string, empty = false) => (
    <select aria-label={label} value={v} onChange={(e) => setV(e.target.value)}>
      {empty && <option value="">跟随基础风格</option>}
      {items.map((i) => (
        <option value={i.id} key={i.id}>
          {i.name}
        </option>
      ))}
    </select>
  )
  const toggle = (
    <div className="seg">
      <button className={!real ? 'on' : ''} onClick={() => original(false)}>
        原创样页
      </button>
      <button className={real ? 'on' : ''} onClick={() => original(true)}>
        网站实拍
      </button>
    </div>
  )
  const devices = (
    <div className="seg">
      <button aria-label="桌面端" className={!mobile ? 'on' : ''} onClick={() => phone(false)}>
        <Monitor />
      </button>
      <button aria-label="移动端" className={mobile ? 'on' : ''} onClick={() => phone(true)}>
        <Smartphone />
      </button>
    </div>
  )
  const picture = (i: Item) =>
    real ? (
      i.modes.includes(mobile ? 'mobile' : 'desktop') ? (
        <img
          className={'shot ' + (mobile ? 'mobile' : '')}
          alt={i.name + ' 网站实拍'}
          src={src(i.id, mobile ? 'mobile' : 'desktop')}
        />
      ) : (
        <p>未获取该尺寸的截图，请在详情的采集记录中发起采集。</p>
      )
    ) : (
      <Frame id={i.id} mobile={mobile} />
    )
  async function collect(refresh = false) {
    wait(true)
    try {
      const r = await post({ op: 'add', url: refresh ? it!.url : url.trim(), refresh })
      const d = await load()
      const x = d?.items.find((i) => i.id === r.id)
      if (x) {
        switchTo(home)
        original(true)
        phone(!x.modes.includes('desktop'))
        select(x.id)
        edit(d?.user[x.id] || {})
        open('detail')
        enter('')
        flash(
          r.exists
            ? '已在图库，已打开原记录'
            : x.modes.length === 2
              ? '已收录到本地图库'
              : '已收录，部分尺寸未取得',
        )
      }
    } catch (e) {
      flash(String(e))
    } finally {
      wait(false)
    }
  }
  const group = (p: Parts) =>
    Object.entries(p)
      .map(([k, v]) => fields[k] + '用' + find(v))
      .join('，')
  const prompt = (id: string, p: Parts) =>
    '使用个人审美库，以 ' +
    find(id) +
    ' 为基础风格' +
    (Object.keys(p).length ? '，' + group(p) : '') +
    '，结合我的偏好设计当前页面，保留现有功能和内容，完成后检查桌面端与移动端。'
  return (
    <>
      <aside inert={!!modal} className={menu ? 'visible' : ''}>
        <div className="logo">
          <b>
            <i />
            <i />
            <i />
          </b>
          DesignDNA
          <button className="burger" onClick={() => nav(false)}>
            <X />
          </button>
        </div>
        <nav>
          {link(home, <Grid2X2 />, items.length)}
          {link(fav, <Heart />, starred.length)}
          {link(recent, <Clock3 />)}
          {link(part, <Blocks />, saved.length)}
          {link(plans, <Blend />, data.plans.length)}
          <h4>风格分类</h4>
          {cats.map((s, i) =>
            link(
              s,
              <i className="dot" style={{ background: tint[i % 6] }} />,
              items.filter((x) => x.category === s).length,
            ),
          )}
        </nav>
        <div className="local">
          <i />
          本地资料库<span>V 1.0</span>
        </div>
      </aside>
      {menu && <div className="shade" onClick={() => nav(false)} />}
      <main inert={!!modal || menu}>
        <header>
          <button className="burger" aria-label="导航" onClick={() => nav(true)}>
            <Menu />
          </button>
          <label className="search">
            <Search />
            <input
              id="search"
              value={q}
              onChange={(e) => query(e.target.value)}
              placeholder="搜索网站、风格或设计特点"
            />
            {q ? (
              <button onClick={() => query('')}>
                <X />
              </button>
            ) : (
              <kbd>⌘ K</kbd>
            )}
          </label>
          <button className="black" onClick={() => open('add')}>
            <Plus />
            收藏网站
          </button>
        </header>
        <div className="content">
          <div className="headline">
            <h1>
              {section}
              <sup>{section === plans ? recipes.length : list.length}</sup>
            </h1>
            <div className="row">
              <button
                className="btn"
                onClick={() => {
                  A(list[0]?.id || 'linear')
                  B(list[1]?.id || (list[0]?.id === 'apple' ? 'linear' : 'apple'))
                  open('compare')
                }}
              >
                <Columns2 />
                对比
              </button>
              <button className="btn" onClick={() => begin()}>
                <Blend />
                组合风格
              </button>
            </div>
          </div>
          {section !== plans && (
            <div className="tools">
              {toggle}
              <div className="hint">
                {real ? '公开页面 · 桌面实拍' : 'Orbit Studio · 同一内容，不同设计'}
              </div>
            </div>
          )}
          {!ready ? (
            <p>正在打开资料库…</p>
          ) : section === plans ? (
            <div className="grid">
              {recipes.map((p) => (
                <div className="recipe" key={p.id}>
                  <h3>{p.name}</h3>
                  <p>基础风格 · {find(p.base)}</p>
                  <p>{group(p.parts)}</p>
                  <div className="row">
                    <button onClick={() => begin(p.base, p.parts, p.name)}>
                      查看组合
                      <ChevronRight />
                    </button>
                    <button title="复制指令" onClick={() => copy(prompt(p.base, p.parts))}>
                      <Copy />
                    </button>
                    <button
                      title="删除组合"
                      onClick={() =>
                        confirm('删除组合「' + p.name + '」？') && change({ op: 'delete', plan: p.id })
                      }
                    >
                      <Trash2 />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid">
              {list.map((i) => {
                const u = user[i.id] || {}
                return (
                  <article key={i.id}>
                    <button onClick={() => show(i)} aria-label={'查看 ' + i.name} className="art">
                      <img
                        src={src(
                          i.id,
                          (real && i.modes.length > 0) || !i.cover
                            ? i.modes.includes('desktop')
                              ? 'desktop'
                              : 'mobile'
                            : 'cover',
                        )}
                        alt={i.name}
                      />
                      {real && !i.modes.length ? <small>尚未采集 · 样页</small> : i.kind === 'auto' && <small>采集初稿</small>}
                      <span>
                        查看风格 <ArrowUpRight />
                      </span>
                    </button>
                    <div className="cardtitle">
                      <button onClick={() => show(i)}>{i.name}</button>
                      <Palette item={i} />
                      <button
                        aria-label={'收藏 ' + i.name}
                        aria-pressed={!!u.favorite}
                        className={'heart ' + (u.favorite ? 'love' : '')}
                        onClick={() => change({ op: 'pref', id: i.id, data: { favorite: !u.favorite } })}
                      >
                        <Heart fill={u.favorite ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                    <div className="tags">
                      {(section === part ? u.parts!.map((k) => fields[k]) : i.tags.slice(0, 3)).join(
                        '   /   ',
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
          {ready && !(section === plans ? recipes : list).length && (
            <div className="empty">
              <FolderHeart size={34} />
              <h3>
                {q
                  ? '没有找到匹配的风格'
                  : section === plans
                    ? '组合自己的一套风格'
                    : section === part
                      ? '还没有收藏组件'
                      : '还没有收藏网站'}
              </h3>
              <p>
                {q
                  ? '试试「极简」或「留白」'
                  : section === part
                    ? '打开任一网站，选择喜欢的设计部分并保存。'
                    : section === plans
                      ? '选择基础风格，再单独替换配色、排版或按钮。'
                      : '点按网站旁的爱心，收藏喜欢的设计。'}
              </p>
              <button className="black" onClick={() => (section === plans ? begin() : switchTo(home))}>
                {section === plans ? '新建组合' : '浏览图库'}
                <ArrowUpRight />
              </button>
            </div>
          )}
        </div>
      </main>
      {modal && (
        <div className="overlay" onClick={(e) => e.target === e.currentTarget && open('')}>
          <section role="dialog" aria-modal="true" className={'dialog ' + modal}>
            <div className="bar">
              <h2>
                {modal === 'add'
                  ? '收藏网站'
                  : modal === 'compare'
                    ? '风格对比'
                    : modal === 'mix'
                      ? '组合风格'
                      : it?.name}
              </h2>
              {modal === 'detail' && it && (
                <a href={it.url} target="_blank" rel="noreferrer">
                  原网站
                  <ArrowUpRight />
                </a>
              )}
              <button aria-label="关闭" className="close" onClick={() => open('')}>
                <X />
              </button>
            </div>
            {modal === 'add' && (
              <form
                className="pad"
                onSubmit={(e) => {
                  e.preventDefault()
                  collect()
                }}
              >
                <p>粘贴公开网页链接，分别采集桌面和移动画面、布局与样式。个人收藏由你手动标记。</p>
                <input
                  className="input"
                  type="url"
                  value={url}
                  placeholder="https://example.com"
                  required
                  autoFocus
                  onChange={(e) => enter(e.target.value)}
                />
                <button className="black" disabled={busy}>
                  {busy ? (
                    <>
                      <LoaderCircle className="spin" />
                      采集中，请稍候
                    </>
                  ) : (
                    <>
                      <Plus />
                      添加到图库
                    </>
                  )}
                </button>
              </form>
            )}
            {modal === 'detail' && it && (
              <div className="split">
                <div className="stage">
                  <div className="tools">
                    {toggle}
                    {devices}
                  </div>
                  {picture(it)}
                  <div className="row wrap">
                    <button className="btn" onClick={() => begin(it.id)}>
                      <Blend />
                      作为基础风格
                    </button>
                    <button className="btn" onClick={() => copy(prompt(it.id, {}))}>
                      <Copy />
                      复制 Codex 指令
                    </button>
                  </div>
                  <details>
                    <summary>采集记录 · {it.modes.length ? it.at.slice(0, 10) : '尚未采集'}</summary>
                    {it.info.map((k, j) => (
                      <p key={j}>
                        {k.note} · 探测滚动 {k.scroll}px{' '}
                        {k.hidden ? '· 本地隐藏遮罩 ' + k.hidden + ' 层' : ''} {k.assetFallback}
                      </p>
                    ))}
                    <button disabled={busy} onClick={() => collect(true)}>
                      <RefreshCw />
                      {busy ? '采集中…' : it.modes.length ? '重新采集' : '采集网站'}
                    </button>
                  </details>
                </div>
                <div className="inspector">
                  <div className="tools">
                    <h3>{it.kind === 'auto' ? '自动归纳初稿' : '设计建议'}</h3>
                    <button
                      className={draft.favorite ? 'love' : ''}
                      onClick={() => edit({ ...draft, favorite: !draft.favorite })}
                    >
                      <Heart fill={draft.favorite ? 'currentColor' : 'none'} />
                      {draft.favorite ? '已收藏' : '收藏整套'}
                    </button>
                  </div>
                  <p>{it.rules.hero}</p>
                  <Palette item={it} labels />
                  <dl>
                    <dt>标题</dt>
                    <dd>
                      {it.tokens.typography.font} · {it.tokens.typography.weight}
                    </dd>
                    <dt>边距</dt>
                    <dd>{it.tokens.layout.space}vw · 移动 6vw</dd>
                    <dt>按钮</dt>
                    <dd>
                      {it.rules.button} · {it.tokens.button}px
                    </dd>
                    <dt>动效</dt>
                    <dd>
                      {it.rules.motion} {it.tokens.motion}ms
                    </dd>
                  </dl>
                  <details>
                    <summary>导航与卡片</summary>
                    <p>
                      {it.rules.navbar}。{it.rules.card}。
                    </p>
                  </details>
                  <h3>收藏喜欢的部分</h3>
                  <div className="row wrap">
                    {Object.entries(fields).map(([k, v]) => {
                      const ps = draft.parts || [],
                        on = ps.includes(k)
                      return (
                        <button
                          key={k}
                          className={'chip ' + (on ? 'chosen' : '')}
                          onClick={() =>
                            edit({ ...draft, parts: on ? ps.filter((x) => x !== k) : [...ps, k] })
                          }
                        >
                          {on && <Check />}
                          {v}
                        </button>
                      )
                    })}
                  </div>
                  <textarea
                    maxLength={800}
                    value={draft.note || ''}
                    onChange={(e) => edit({ ...draft, note: e.target.value })}
                    placeholder="喜欢的细节或使用场景"
                  />
                  <textarea
                    maxLength={800}
                    value={draft.avoid || ''}
                    onChange={(e) => edit({ ...draft, avoid: e.target.value })}
                    placeholder="以后避免使用的元素"
                  />
                  <button
                    className="black full"
                    onClick={() =>
                      change({ op: 'pref', id: it.id, data: draft }, () => flash('个人偏好已保存'))
                    }
                  >
                    保存偏好
                  </button>
                </div>
              </div>
            )}
            {modal === 'compare' && (
              <div className="pad">
                <div className="tools">
                  {toggle}
                  {devices}
                </div>
                <div className="duo">
                  {[left, right].map((v, i) => (
                    <div key={i}>
                      {dropdown(v, i ? B : A, '对比 ' + (i + 1))}
                      {picture(items.find((x) => x.id === v)!)}
                      <p>{items.find((x) => x.id === v)?.rules.hero}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {modal === 'mix' && (
              <div className="split">
                <div className="stage">
                  <div className="tools">
                    <b>Orbit Studio</b>
                    {devices}
                  </div>
                  {html && <Frame html={html} mobile={mobile} />}
                  <p>
                    以 {find(base)} 为基础{group(parts) && '，' + group(parts)}。
                  </p>
                  <button className="btn" onClick={() => copy(prompt(base, parts))}>
                    <Copy />
                    复制 Codex 指令
                  </button>
                </div>
                <div className="inspector">
                  <h3>基础风格</h3>
                  {dropdown(base, choose, '基础风格')}
                  <h3>单独替换</h3>
                  {Object.entries(fields).map(([k, v]) => (
                    <label className="field" key={k}>
                      {v}
                      {dropdown(
                        parts[k] || '',
                        (x) => {
                          let next = { ...parts }
                          if (x) next[k] = x
                          else delete next[k]
                          compose(next)
                        },
                        v,
                        true,
                      )}
                    </label>
                  ))}
                  <input
                    className="input"
                    placeholder="组合名称"
                    maxLength={50}
                    value={name}
                    onChange={(e) => title(e.target.value)}
                  />
                  <button
                    className="black full"
                    onClick={() =>
                      change({ op: 'save', base, parts, name }, () => {
                        open('')
                        switchTo(plans)
                        flash('已保存组合')
                      })
                    }
                  >
                    保存为新组合
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
      {msg && <div role="status">{msg}</div>}
    </>
  )
}
