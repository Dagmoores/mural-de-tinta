import type { Register, ThemeSetArgs } from 'claude-code'

// ---------------------------------------------------------------------------
// Mural de tinta: lateral
//
// A API de temas não tem um escopo "só a barra lateral": as cores (`colors`)
// valem para o app inteiro e o estilo (`style`) só mexe nas mensagens. Então
// esta variante não muda cor nenhuma do app nem as mensagens. Ela pinta só o
// fundo (`backdrop`), e só numa faixa à esquerda, da largura da barra lateral.
// O resto da cena fica transparente, então o chat continua com o fundo padrão.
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

// A cena tem viewBox de STRIP x TALL e fica presa no canto esquerdo
// (xMinYMin meet): a altura da janela manda na escala, e o resto da janela,
// à direita da faixa, fica vazio. Numa janela de 1000 px de altura a faixa
// tem 300 px de largura.
const STRIP = 300 // largura da faixa, um pouco mais que a barra lateral
const TALL = 1000 // altura da faixa
const INKS = ['c0', 'c1', 'c2', 'c3', 'c5']

function buildScene(): string {
  const r = rng(1951)
  const n = (v: number) => Math.round(v)
  const pick = () => (r() < 0.3 ? 'c0' : INKS[1 + Math.floor(r() * (INKS.length - 1))]) ?? 'c0'
  const parts: string[] = []

  // Lona: a faixa inteira, com a borda direita em pincelada seca (irregular).
  let edge = `M0 0H${STRIP - 18}`
  for (let y = 0; y <= TALL; y += 40) {
    edge += `L${n(STRIP - 26 + r() * 26)} ${y}`
  }
  edge += `L0 ${TALL}Z`
  parts.push(`<path class="lona" d="${edge}"/>`)

  // Pinceladas: cada uma com uma sombra dura deslocada, como tinta grossa.
  for (let i = 0; i < 26; i++) {
    let x = r() * STRIP * 0.9
    let y = r() * TALL
    let d = `M${n(x)} ${n(y)}`
    const segs = 1 + Math.floor(r() * 3)
    for (let k = 0; k < segs; k++) {
      const x1 = Math.min(STRIP - 30, Math.max(4, x + (r() - 0.5) * 260))
      const y1 = y + (r() - 0.5) * 320
      x = Math.min(STRIP - 30, Math.max(4, x + (r() - 0.5) * 240))
      y += (r() - 0.5) * 300
      d += `Q${n(x1)} ${n(y1)} ${n(x)} ${n(y)}`
    }
    const w = (2 + r() * r() * 14).toFixed(1)
    const delay = (i * 0.4).toFixed(2)
    parts.push(
      `<path class="g sh" d="${d}" stroke-width="${w}" pathLength="1" transform="translate(3 3)" style="animation-delay:${delay}s"/>` +
        `<path class="g ${pick()}" d="${d}" stroke-width="${w}" pathLength="1" style="animation-delay:${delay}s"/>`,
    )
  }

  // Respingos: mancha, gotas em volta e às vezes um escorrido.
  for (let i = 0; i < 22; i++) {
    const cx = 10 + r() * (STRIP - 50)
    const cy = r() * TALL
    const rad = 5 + r() * r() * 26
    const ink = pick()
    const delay = (1.2 + i * 0.5).toFixed(2)
    let g = `<g class="s ${ink}" style="animation-delay:${delay}s;transform-origin:${n(cx)}px ${n(cy)}px">`
    g += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(rad)}"/>`
    const drops = 3 + Math.floor(r() * 7)
    for (let k = 0; k < drops; k++) {
      const a = r() * Math.PI * 2
      const dist = rad * (1.2 + r() * 2.4)
      const dx = Math.min(STRIP - 24, Math.max(2, cx + Math.cos(a) * dist))
      g += `<circle cx="${n(dx)}" cy="${n(cy + Math.sin(a) * dist)}" r="${(0.8 + r() * rad * 0.2).toFixed(1)}"/>`
    }
    g += '</g>'
    parts.push(g)

    if (r() < 0.4) {
      const len = 30 + r() * 110
      const dw = Math.max(2, rad * 0.3)
      const dd = (Number(delay) + 1).toFixed(2)
      parts.push(
        `<g class="dr ${ink}" style="animation-delay:${dd}s;transform-origin:${n(cx)}px ${n(cy)}px">` +
          `<rect x="${n(cx - dw / 2)}" y="${n(cy)}" width="${n(dw)}" height="${n(len)}" rx="${n(dw / 2)}"/>` +
          `<circle cx="${n(cx)}" cy="${n(cy + len)}" r="${(dw * 0.75).toFixed(1)}"/></g>`,
      )
    }
  }

  // Algumas gotas continuam escorrendo devagar.
  for (let i = 0; i < 4; i++) {
    const x = 20 + r() * (STRIP - 70)
    const y = r() * TALL * 0.5
    const dur = (18 + r() * 10).toFixed(1)
    const delay = (r() * 16).toFixed(1)
    parts.push(
      `<g class="run ${pick()}" style="animation-duration:${dur}s;animation-delay:${delay}s">` +
        `<rect x="${n(x - 2)}" y="${n(y)}" width="4" height="22" rx="2"/>` +
        `<circle cx="${n(x)}" cy="${n(y + 22)}" r="4"/></g>`,
    )
  }

  const style = `
    svg { --bg: #ece5d6; --sh: #1c1a17; --c0: #1c1a17; --c1: #d62828; --c2: #f2b705; --c3: #1f4fbf; --c5: #b5651d; }
    @media (prefers-color-scheme: dark) {
      svg { --bg: #141312; --sh: #000000; --c0: #f4efe6; --c1: #ff4d4d; --c2: #ffd23f; --c3: #4d8bff; --c5: #e08a3c; }
    }
    .lona { fill: var(--bg); }
    .c0 { --ink: var(--c0); } .c1 { --ink: var(--c1); } .c2 { --ink: var(--c2); }
    .c3 { --ink: var(--c3); } .c5 { --ink: var(--c5); }
    .g { fill: none; stroke: var(--ink); stroke-linecap: round; stroke-linejoin: round; opacity: .55;
         animation: draw 6s cubic-bezier(.2,.7,.3,1) both; }
    .sh { --ink: var(--sh); opacity: .25; }
    .s, .dr, .run { fill: var(--ink); }
    .s { opacity: .6; animation: splat 1.4s cubic-bezier(.2,1.6,.4,1) both; }
    .dr { opacity: .6; animation: drip 8s ease-out both; }
    .run { opacity: 0; animation-name: run; animation-timing-function: ease-in; animation-iteration-count: infinite; }
    @keyframes draw { from { stroke-dasharray: 1; stroke-dashoffset: 1; } to { stroke-dasharray: 1; stroke-dashoffset: 0; } }
    @keyframes splat { from { transform: scale(.1); opacity: 0; } to { transform: scale(1); opacity: .6; } }
    @keyframes drip { from { transform: scaleY(0); } to { transform: scaleY(1); } }
    @keyframes run { 0% { transform: translateY(0); opacity: 0; } 10% { opacity: .6; }
                     80% { opacity: .6; } 100% { transform: translateY(220px); opacity: 0; } }
  `

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${STRIP} ${TALL}" preserveAspectRatio="xMinYMin meet">` +
    `<style>${style}</style>` +
    parts.join('') +
    '</svg>'
  )
}

const SCENE = buildScene()

// Só o fundo: sem `colors` (o app mantém as cores dele) e sem `style`
// (as mensagens ficam como são). O vidro deixa os painéis translúcidos, que é
// o que faz a tinta aparecer por trás da barra lateral; sem ele (`false`) os
// painéis ficam opacos e a faixa some debaixo da lateral.
const LOOK: ThemeSetArgs = {
  backdrop: { scene: 'mural-lateral', glass: { blur: 2, opacity: 0.3 } },
}

// Diagnóstico temporário: o aviso do fundo sai uma vez por carga do mod.
let painted = false

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // Diagnóstico temporário: diz na tela o que o app respondeu ao tema.
    try {
      const set = await $.theme.set(LOOK)
      $.ui.toast(set.isDrawn ? 'Mural lateral: tema aceito' : `Mural lateral: tema não desenhado (${set.reason})`)
    } catch (error) {
      $.ui.toast(`Mural lateral: o app recusou o tema: ${String(error)}`)
      $.ui.log(String(error))
    }
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop') {
      return next(e)
    }
    if (!painted) {
      painted = true
      $.ui.toast('Mural lateral: o app pediu o fundo, desenhando a faixa')
    }
    const { Svg } = $.ui.resolve(e)
    return <Svg source={SCENE} isInteractive alt="Faixa de action painting atrás da barra lateral: pinceladas e respingos de tinta preta, vermelha, amarela, azul e ocre" />
  })
}
