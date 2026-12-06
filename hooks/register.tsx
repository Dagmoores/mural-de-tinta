import type { Register, ThemeSetArgs, ThemeMessageRule } from 'claude-code'

import { makeColors } from './make-colors.js'

// ---------------------------------------------------------------------------
// Cores: lona crua de dia, lona preta de noite. Papéis puxados das tintas.
// ---------------------------------------------------------------------------
const { theme, problems } = makeColors({
  label: 'Mural de tinta',
  roles: { accent: '#1f4fbf', danger: '#d62828', success: '#2a9d4b', warning: '#e8a317', pro: '#8e3fbf' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#ece5d6',
        'surface-1': '#f3eee3',
        'surface-2': '#faf7f0',
        'text-primary': '#1c1a17',
        'text-secondary': '#45403a',
        'text-muted': '#615a51',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#141312',
        'surface-1': '#1c1b19',
        'surface-2': '#242220',
        'surface-3': '#2b2926',
        'text-primary': '#f4efe6',
        'text-secondary': '#d3ccc0',
        'text-muted': '#aaa296',
      },
    },
  },
})

// ---------------------------------------------------------------------------
// A cena: gerada com uma semente fixa, então o mural é sempre o mesmo.
// ---------------------------------------------------------------------------
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const W = 1600
const H = 1000
// Tintas: c0 preto/branco (troca com o modo), depois vermelho, amarelo, azul, branco/creme, ocre.
const INKS = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5']

function buildScene(): string {
  const r = rng(1950)
  const n = (v: number) => Math.round(v)
  const pick = () => (r() < 0.32 ? 'c0' : INKS[1 + Math.floor(r() * (INKS.length - 1))]) ?? 'c0'
  const parts: string[] = []

  // Gestos longos: linhas jogadas com o pincel, em laços.
  for (let i = 0; i < 72; i++) {
    let x = r() * W
    let y = r() * H
    let d = `M${n(x)} ${n(y)}`
    const segs = 2 + Math.floor(r() * 4)
    for (let k = 0; k < segs; k++) {
      const x1 = x + (r() - 0.5) * 700
      const y1 = y + (r() - 0.5) * 500
      const x2 = x + (r() - 0.5) * 700
      const y2 = y + (r() - 0.5) * 500
      x += (r() - 0.5) * 600
      y += (r() - 0.5) * 420
      d += `C${n(x1)} ${n(y1)} ${n(x2)} ${n(y2)} ${n(x)} ${n(y)}`
    }
    const w = (1.2 + r() * r() * 16).toFixed(1)
    const delay = (i * 0.35).toFixed(2)
    parts.push(`<path class="g ${pick()}" d="${d}" stroke-width="${w}" pathLength="1" style="animation-delay:${delay}s"/>`)
  }

  // Respingos: uma mancha, gotas em volta e às vezes um escorrido.
  for (let i = 0; i < 52; i++) {
    const cx = r() * W
    const cy = r() * H
    const rad = 8 + r() * r() * 52
    const ink = pick()
    const delay = (1.5 + i * 0.45).toFixed(2)
    let g = `<g class="s ${ink}" style="animation-delay:${delay}s;transform-origin:${n(cx)}px ${n(cy)}px">`
    g += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(rad)}"/>`
    const drops = 4 + Math.floor(r() * 9)
    for (let k = 0; k < drops; k++) {
      const a = r() * Math.PI * 2
      const dist = rad * (1.1 + r() * 2.8)
      g += `<circle cx="${n(cx + Math.cos(a) * dist)}" cy="${n(cy + Math.sin(a) * dist)}" r="${(0.8 + r() * rad * 0.22).toFixed(1)}"/>`
    }
    g += '</g>'
    parts.push(g)

    if (r() < 0.45) {
      const len = 40 + r() * 160
      const dw = Math.max(2, rad * 0.35)
      const dd = (Number(delay) + 1.2).toFixed(2)
      parts.push(
        `<g class="dr ${ink}" style="animation-delay:${dd}s;transform-origin:${n(cx)}px ${n(cy)}px">` +
          `<rect x="${n(cx - dw / 2)}" y="${n(cy)}" width="${n(dw)}" height="${n(len)}" rx="${n(dw / 2)}"/>` +
          `<circle cx="${n(cx)}" cy="${n(cy + len)}" r="${(dw * 0.75).toFixed(1)}"/></g>`,
      )
    }
  }

  // Gotas que continuam escorrendo devagar, sem parar.
  for (let i = 0; i < 9; i++) {
    const x = r() * W
    const y = r() * H * 0.5
    const ink = pick()
    const dur = (16 + r() * 12).toFixed(1)
    const delay = (r() * 20).toFixed(1)
    parts.push(
      `<g class="run ${ink}" style="animation-duration:${dur}s;animation-delay:${delay}s">` +
        `<rect x="${n(x - 2)}" y="${n(y)}" width="4" height="26" rx="2"/>` +
        `<circle cx="${n(x)}" cy="${n(y + 26)}" r="4"/></g>`,
    )
  }

  const style = `
    svg { --bg: #ece5d6; --c0: #1c1a17; --c1: #d62828; --c2: #f2b705; --c3: #1f4fbf; --c4: #fbf8f1; --c5: #b5651d; }
    @media (prefers-color-scheme: dark) {
      svg { --bg: #141312; --c0: #f4efe6; --c1: #ff4d4d; --c2: #ffd23f; --c3: #4d8bff; --c4: #3a3632; --c5: #e08a3c; }
    }
    .bg { fill: var(--bg); }
    #calm stop { stop-color: var(--bg); }
    .c0 { --ink: var(--c0); } .c1 { --ink: var(--c1); } .c2 { --ink: var(--c2); }
    .c3 { --ink: var(--c3); } .c4 { --ink: var(--c4); } .c5 { --ink: var(--c5); }
    .g { fill: none; stroke: var(--ink); stroke-linecap: round; stroke-linejoin: round; opacity: .9;
         animation: draw 7s cubic-bezier(.2,.7,.3,1) both; }
    .s, .dr, .run { fill: var(--ink); }
    .s { opacity: .92; animation: splat 1.4s cubic-bezier(.2,1.6,.4,1) both; }
    .dr { opacity: .92; animation: drip 9s ease-out both; }
    .run { opacity: 0; animation-name: run; animation-timing-function: ease-in; animation-iteration-count: infinite; }
    @keyframes draw { from { stroke-dasharray: 1; stroke-dashoffset: 1; } to { stroke-dasharray: 1; stroke-dashoffset: 0; } }
    @keyframes splat { from { transform: scale(.1); opacity: 0; } to { transform: scale(1); opacity: .92; } }
    @keyframes drip { from { transform: scaleY(0); } to { transform: scaleY(1); } }
    @keyframes run { 0% { transform: translateY(0); opacity: 0; } 10% { opacity: .85; }
                     80% { opacity: .85; } 100% { transform: translateY(260px); opacity: 0; } }
  `

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
    `<style>${style}</style><rect class="bg" width="${W}" height="${H}"/>` +
    parts.join('') +
    // Faixa calma no meio, onde fica o chat: a tinta aparece de leve.
    '<defs><linearGradient id="calm" x1="0" y1="0" x2="1" y2="0">' +
    '<stop offset="0" stop-opacity="0"/><stop offset="0.24" stop-opacity="0"/>' +
    '<stop offset="0.38" stop-opacity="0.8"/><stop offset="0.62" stop-opacity="0.8"/>' +
    '<stop offset="0.76" stop-opacity="0"/><stop offset="1" stop-opacity="0"/>' +
    '</linearGradient>' +
    // No alto a tinta continua viva: a faixa calma só começa mais abaixo.
    '<linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0.06" stop-color="#fff" stop-opacity="0"/><stop offset="0.26" stop-color="#fff"/></linearGradient>' +
    `<mask id="fromtop"><rect width="${W}" height="${H}" fill="url(#top)"/></mask></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#calm)" mask="url(#fromtop)"/>` +
    '</svg>'
  )
}

const SCENE = buildScene()

// ---------------------------------------------------------------------------
// Mensagens: suas falas em blocos de tinta, as respostas em telas com moldura.
// ---------------------------------------------------------------------------
const hardShadow = { x: 4, y: 4, blur: 0, color: '#1c1a17' }
const userBase: ThemeMessageRule = { radius: [18, 18, 4, 18], padding: 14, shadow: hardShadow }

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'mural', glass: { blur: 3, opacity: 0.22 } },
  style: {
    Heading: { fontWeight: 'bold', letterSpacing: 0.5 },
    UserMessage: [
      { ...userBase, backgroundColor: '#f2b705', color: '#1c1a17', rotate: -1 },
      { ...userBase, backgroundColor: '#1f4fbf', color: '#ffffff', rotate: 0.8 },
      { ...userBase, backgroundColor: '#d62828', color: '#ffffff', rotate: -0.6 },
    ],
    AssistantMessage: {
      backgroundColor: 'surface-2',
      color: 'text-primary',
      borderColor: 'text-primary',
      borderWidth: 2,
      radius: 6,
      padding: 16,
      shadow: { x: 5, y: 5, blur: 0, color: '#d6282888' },
    },
    ToolUse: { backgroundColor: 'surface-1', radius: 6, paddingX: 8, borderColor: 'text-muted', borderWidth: 1 },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    try {
      const set = await $.theme.set(LOOK)
      if (!set.isDrawn) {
        $.ui.status(set.reason)
      }
    } catch (error) {
      $.ui.log(String(error))
      const { style: _style, ...plain } = LOOK
      await $.theme.set(plain)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    return <Svg source={SCENE} alt="Mural de action painting: linhas e respingos de tinta preta, vermelha, amarela e azul sobre lona" isInteractive />
  })
}
