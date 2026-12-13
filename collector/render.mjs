const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
function art(id) {
  let lines = many(
    43,
    (i) =>
      `<path d="M-50 ${125 + i * 5} C110 ${450 - i * 8} 260 ${-220 + i * 11} 420 ${170 + i * 3} S680 ${380 - i * 9} 810 ${110 + i * 3}" fill="none" stroke="url(#ice)" stroke-width="2"/>`,
  )
  let rings = many(
    14,
    (i) =>
      `<ellipse cx="355" cy="220" rx="${155 + i * 4}" ry="${38 + i * 3}" transform="rotate(${i * 8 - 60} 355 220)" fill="none" stroke="url(#metal)" stroke-width="17"/>`,
  )
  let panel = `<rect x="48" y="64" width="632" height="366" fill="#18191f" rx="20" stroke="#484954"/><g fill="#999ca9" font-family="monospace" font-size="15"><text x="80" y="109">●　●　●　　 /　 ORBIT STUDIO</text><text x="530" y="109">02 : 48　 ◎</text><path d="M50 133H680" stroke="#373841"/>${many(32, (i) => `<rect x="${93 + i * 17}" y="${354 - 12 * Math.cos(i)}" rx="3" width="10" height="33" fill="${i < 15 ? '#baa7ff' : '#41424e'}"/>`)}</g>${lines}`
  let city = `<rect x="0" width="720" height="440" fill="#f5a349"/><circle cx="485" cy="182" r="126" fill="#ffe998"/><path d="M0 250L160 92 310 257 418 172 581 241 720 98V440H0" fill="#e76135"/><path d="M0 280L120 203 320 351 540 231 720 304V440H0" fill="#893c53"/><path d="M0 295Q260 470 720 270V440H0" fill="#302946"/><path d="M185 270L255 213 326 270V360H185" fill="#fae9c6"/><path d="M178 272L255 199 334 272H300L255 235 208 272" fill="#382734"/><rect x="237" y="296" width="32" height="65" fill="#32273a"/>`
  const az = `<rect width="720" height="440" fill="#cdc1aa"/><path fill="#e4dcc8" d="M0 0H540L143 440H0"/><ellipse cx="448" cy="390" rx="245" ry="20" fill="#423224" opacity=".22"/><g transform="translate(360 245) rotate(-13)"><rect x="-126" y="-179" width="252" height="349" rx="96" fill="url(#amber)"/><rect x="-121" y="-34" width="242" height="137" fill="#f6f1de"/><text y="14" text-anchor="middle" font-size="34" fill="#30271b" font-family="Georgia">Orbit Studio</text><path d="M-105 29H105M-105 80H105" stroke="#40392c"/><text y="61" text-anchor="middle" font-size="13" letter-spacing="4" font-family="monospace">STEREO 01</text></g>`
  const forms = `<rect width="720" height="440" fill="#fc6350"/><circle cx="200" cy="220" r="170" fill="#ffcb34"/><path d="M360 0H720V440H360Q720 330 360 220Q720 110 360 0" fill="#5335dc"/><g transform="translate(360 220)">${many(12, (i) => `<ellipse rx="47" ry="138" cy="-67" transform="rotate(${i * 30})" fill="#c6fba1"/>`)}<circle r="76"/><circle r="16" fill="white"/></g>`
  const poster = `<rect width="720" height="440" fill="#ff394b"/><circle cx="410" cy="201" r="173" fill="#151414"/><circle cx="410" cy="201" r="40" fill="#fff8e8"/><g fill="none" stroke="#fff8e8" transform="rotate(-28 410 201)">${many(4, (i) => `<ellipse cx="410" cy="201" rx="${315 + i * 20}" ry="${54 + i * 21}" stroke-width="${i ? 2 : 8}"/>`)}</g><path d="M36 404h180M28 391h72" stroke="black" stroke-width="8"/><text x="35" y="57" font-family="monospace" font-size="24" font-weight="bold">F / 01</text>`
  const sketch = `<g fill="#fff" stroke="#191918" stroke-width="6"><path d="M106 252L420 48 620 200 288 419Z" fill="#f9d34f"/><path d="M136 210L395 35 611 170 300 369Z"/><ellipse cx="364" cy="187" rx="168" ry="92" fill="#202020" transform="rotate(-14 364 187)"/><ellipse cx="364" cy="187" rx="58" ry="32"/><path d="M522 184L570 102 628 126M92 154Q60 82 141 83M109 130L161 131M546 270L628 270M526 293L605 351" fill="none"/></g>`
  const disc = `<circle cx="360" cy="220" r="205" fill="#222"/>${many(28, (i) => `<circle cx="360" cy="220" r="${80 + i * 4.4}" fill="none" stroke="url(#metal)" opacity=".5" />`)}<circle cx="360" cy="220" r="72" fill="#dd3333"/><circle cx="360" cy="220" r="14" fill="white"/>`
  const svg =
    {
      apple: rings,
      fortiche: poster,
      linear: panel,
      vercel: many(
        26,
        (i) =>
          `<path d="M360 ${20 + i * 8}L${56 + i * 11} 388H${664 - i * 11}Z" fill="none" stroke="currentColor" stroke-width="3"/>`,
      ),
      aesop: az,
      figma: forms,
      github: panel
        .replaceAll('#18191f', '#112519')
        .replaceAll('#baa7ff', '#50cc8f')
        .replaceAll('url(#ice)', '#37bb74')
        .replaceAll('ORBIT STUDIO', 'STUDIO / MAIN'),
      airbnb: city,
      notion: sketch,
      nothing: disc,
      sspai: sketch.replace('#f9d34f', '#e6413b'),
      stripe: `<g transform="rotate(-15 360 220)">${many(38, (i) => `<ellipse cx="${190 + i * 10}" cy="220" rx="161" ry="155" stroke="url(#sun)" stroke-width="26" fill="none"/>`)}</g>`,
    }[id] || disc
  return `<svg viewBox="0 0 720 440" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Orbit 声音装置插画"><defs>
 <linearGradient id="ice"><stop stop-color="#7552fa"/><stop offset=".44" stop-color="#b8acff"/><stop offset="1" stop-color="#588cff"/></linearGradient>
 <linearGradient id="sun" x2=".4" y2="1"><stop stop-color="#ffba41"/><stop offset=".31" stop-color="#ff628c"/><stop offset=".66" stop-color="#aa69ff"/><stop offset="1" stop-color="#4732ea"/></linearGradient>
 <linearGradient id="metal" x2=".8" y2="1"><stop stop-color="#44557a"/><stop offset=".18" stop-color="#c6dafa"/><stop offset=".29" stop-color="#fff"/><stop offset=".37" stop-color="#6b8cc8"/><stop offset=".5" stop-color="#15294a"/><stop offset=".62" stop-color="#819cc7"/><stop offset=".8" stop-color="#e3f8ff"/><stop offset="1" stop-color="#223e77"/></linearGradient>
 <linearGradient id="amber"><stop stop-color="#261b0a"/><stop offset=".22" stop-color="#9b5a23"/><stop offset=".6" stop-color="#402312"/><stop offset="1" stop-color="#130e0b"/></linearGradient>
 </defs>${svg}</svg>`
}
export function theme(t) {
  const [paper, ink, accent, muted, surface] = t.colors
  const rgb = accent
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
  const on = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2] > 0.179 ? '#101014' : '#fff'
  return `.dna{--paper:${paper};--ink:${ink};--accent:${accent};--muted:${muted};--surface:${surface};--on:${on};--space:${t.layout.space}vw;--rad:${t.card}px;--btn:${t.button}px;--speed:${t.motion}ms;--display:${t.typography.font};--weight:${t.typography.weight};color:var(--ink);background:var(--paper);font:16px/1.5 system-ui,sans-serif}
.dna .action{border:1px solid var(--accent);background:var(--accent);color:var(--on);border-radius:var(--btn);font:600 15px/1.2 system-ui;display:inline-flex;gap:18px;padding:13px 22px;text-decoration:none;align-items:center;transition:transform var(--speed),filter var(--speed)}
.dna .action:hover{transform:translateY(-3px);filter:brightness(1.15)}
.dna .panel{border-radius:var(--rad);background:var(--surface);border:1px solid color-mix(in srgb,var(--ink) 14%,transparent)}
.dna .heading{font-family:var(--display);font-weight:var(--weight);letter-spacing:-.055em;line-height:1.02;text-wrap:balance}
@media(prefers-reduced-motion:reduce){.dna *{transition:none!important;animation:none!important;scroll-behavior:auto!important}}`
}
export function preview(item) {
  const { id, tokens: t, sources = {} } = item
  const artId = sources.hero || id
  const css = `*{box-sizing:border-box}body,figure,h1,h2,p{margin:0}a{color:inherit;text-decoration:none}header,nav,footer{display:flex;align-items:center;justify-content:space-between}header{margin:0 var(--space);height:78px;font-size:14px}header b{font-size:24px;letter-spacing:-1px}nav{gap:3vw}nav a:hover{text-decoration:underline}main{display:flex;align-items:center;min-height:calc(100svh - 78px);padding:3vw var(--space) 5vw;gap:3vw;position:relative;isolation:isolate}article{flex:1;min-width:0;z-index:1}figure{width:50%;transition:transform var(--speed)}figure:hover{transform:scale(1.025)}svg{display:block;width:100%;border-radius:var(--rad)}.heading{font-size:clamp(44px,6.7vw,138px);margin:1.6vw 0}p{color:var(--muted);font-size:clamp(16px,1.6vw,29px);margin-bottom:1.9em}small{font:550 12px monospace;letter-spacing:.14em}
.reverse{flex-direction:row-reverse}.center{flex-direction:column;justify-content:center;text-align:center;gap:2vh}.center article{flex:none}.center figure{width:min(58vw,74vh)}.center h1{font-size:clamp(52px,6.5vw,130px)}
.left{align-items:center}.poster{flex-direction:column-reverse;justify-content:center;gap:0}.poster article{flex:none;width:100%;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap}.poster figure{width:100%;height:54vh}.poster svg{height:100%;background:#ff394b}.poster h1{font-size:8vw;text-transform:uppercase}.poster p{margin:0;transform:rotate(-5deg);font-family:cursive}.poster small{display:none}
[data-art=linear] main:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 76% 57%,#7267ff3d,transparent 47%);z-index:-1}
[data-art=linear] main:not(.center):not(.poster) figure{transform:perspective(1250px) rotateY(-17deg) rotateZ(-4deg);width:54%}
[data-art=stripe] figure{transform:rotate(-16deg)}[data-art=stripe] header{border-bottom:1px solid #a1a9cc60}
[data-art=vercel] main{background-image:linear-gradient(#8282821a 1px,transparent 1px),linear-gradient(90deg,#8282821a 1px,transparent 1px);background-size:6vw 6vw}
[data-art=nothing] figure{background:radial-gradient(#777 1px,transparent 1.5px) 0 0 / 7px 7px}
[data-art=aesop] h1{letter-spacing:-.045em;font-size:5.6vw}
[data-nav=fortiche] header{text-transform:uppercase;border-bottom:2px solid}
[data-nav=airbnb] nav{box-shadow:0 2px 14px #0002;border-radius:90px;padding:10px 2vw}
[data-nav=apple] header{height:56px;justify-content:space-around;font-size:13px}
[data-nav=apple] main{min-height:calc(100svh - 56px)}
[data-nav=linear] header,[data-nav=github] header,[data-nav=sspai] header{border-bottom:1px solid color-mix(in srgb,var(--ink) 18%,transparent)}
[data-nav=linear] nav a:last-child,[data-nav=figma] nav a:last-child{padding:6px 12px;background:var(--ink);color:var(--paper);border-radius:var(--btn)}
[data-nav=nothing] header,[data-nav=vercel] header{font-family:monospace;border-bottom:1px dashed var(--muted)}
[data-nav=aesop] header b{font:27px Georgia}
[data-nav=notion] header b{letter-spacing:-1.8px;font-weight:900}
[data-nav=stripe] nav a:last-child,[data-nav=sspai] header b{color:var(--accent)}
[data-button=aesop] .action{min-width:225px;justify-content:space-between;background:none;color:var(--ink);border-color:var(--ink)}
[data-button=aesop] .action:hover,[data-button=fortiche] .action:hover{color:var(--paper);background:var(--ink)}
[data-button=fortiche] .action{border:1px dashed var(--ink);text-transform:uppercase}
[data-button=linear] .action{box-shadow:inset 0 1px 0 #fff5;font-size:14px}
[data-button=stripe] .action{padding:12px 16px;gap:12px}[data-button=stripe] .action span{transition:transform var(--speed)}
[data-button=stripe] .action:hover span{transform:translateX(4px)}
[data-art=fortiche] figure:hover{transform:rotate(-1.2deg)}[data-art=figma] figure:hover{transform:rotate(5deg)}
section{margin:4vw var(--space);padding:4vw}section h2{font-size:clamp(32px,4vw,80px)!important}footer{margin:4vw var(--space);font:13px monospace}
@media(max-width:760px){header{height:64px}nav a:first-child{display:none}header{margin:0 6vw}main,.reverse,.poster{flex-direction:column;justify-content:center;align-items:stretch;gap:36px;padding:42px 6vw}main article{flex:none}main figure,.center figure,[data-art=linear] main:not(.center):not(.poster) figure,.poster figure{width:100%;height:auto}.poster article{gap:18px}.heading,[data-art=aesop] h1,.poster h1,.center h1{font-size:clamp(39px,11vw,80px);margin:18px 0}p{margin-bottom:24px}.poster p{transform:none}.poster svg{height:auto}header b{font-size:19px}nav{font-size:12px}section{padding:24px}footer{margin:42px 6vw}}`
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Orbit Studio</title><style>${theme(t)}${css}</style><body id="top" class="dna" data-art="${artId}" data-nav="${sources.navbar || id}" data-button="${sources.button || id}"><header><b>◉ Orbit</b><nav><a href="#series">声音系列</a><a href="#about">关于我们 ↗</a></nav></header><main class="${t.layout.mode}"><article><small>COLLECTION　 /　 01</small><h1 class="heading">Sound in Motion</h1><p>听见城市，收藏每一段回声。</p><a class="action" href="#series">探索系列 <span>→</span></a></article><figure>${art(artId)}</figure></main><section class="panel" id="series"><small>01　 /　 FIELD RECORDINGS</small><h2 class="heading">海岸线以南</h2><p>清晨六点，海风掠过码头。我们在三座城市记录潮汐，编成这一辑声音日记。</p><details><summary>查看录音手记</summary>海口 · 厦门 · 泉州　 /　 立体声　 /　 28 分钟</details></section><footer id="about">Orbit · 城市声音档案<a href="#top">回到顶部 ↑</a></footer></body></html>`
}
