import { useEffect, useRef } from "react"
import { resolveCursorTarget, type CursorTarget } from "../motion/cursorTargets"
import { subscribePointer, type PointerFrame } from "../motion/pointerBus"
import { FINE_POINTER_QUERY, ORBIT_QUERY, watchQuery } from "../motion/prefs"

/**
 * Cursor do site (um único componente, um único assinante do `pointerBus`).
 *
 * Red Orbit: anel vermelho fino com um ponto central que substitui o cursor
 * do sistema. O ponto acompanha o ponteiro exatamente; o anel o segue com
 * uma suavização curta (interpolação por quadro, só enquanto ainda se move).
 * O estado visual vem de `data-kind` no contêiner e é decidido por
 * `resolveCursorTarget` (ver motion/cursorTargets.ts), lendo atributos:
 * - padrão: anel pequeno + ponto;
 * - `link`: links e botões, anel maior com preenchimento translúcido;
 * - `label` (`data-cursor-label="Explorar"`): expansão maior e um indicador
 *   textual ao lado (Explorar, Ampliar, Visitar, Repositório), só quando o
 *   alvo é grande o bastante para não cobrir conteúdo;
 * - `open` (`data-cursor="open"`): o anel se recolhe e o cartão "Abrir site"
 *   (nome da aplicação + endereço do deploy) ocupa o lugar do cursor;
 * - `native`: campos de texto, selects e `data-cursor="native"` devolvem o
 *   cursor do sistema (I-beam e caret intactos).
 * O clique contrai e devolve o anel (Web Animations, sem atrasar nada).
 *
 * Quando o Red Orbit vale: ponteiro fino com hover (mouse/trackpad) e sem
 * `prefers-reduced-motion`. Só então `html.has-orbit` aplica `cursor: none`,
 * e a classe sai quando o ponteiro deixa a janela, a janela perde o foco ou
 * o ponteiro entra em um campo de texto. Em toque nada é registrado. Com
 * movimento reduzido valem o cursor do sistema, o cartão e o rótulo, como
 * antes. Posições são gravadas direto no DOM (`translate3d`); texto e medidas
 * só mudam quando o alvo muda.
 */
const EDGE = 12 // distância mínima (px) entre o cartão e a borda da janela
const RING_MARGIN = 10 // o anel não passa desta distância da borda
const RING_FOLLOW = 0.3 // fração do caminho por quadro a 60 fps
const SCROLL_IDLE = 140 // ms sem rolar para reavaliar o que está sob o ponteiro

function hostOf(url: string | null) {
  if (!url) return ""
  try {
    return new URL(url).host
  } catch {
    return url
  }
}

export function OpenCursor() {
  const orbitRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const pressRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLSpanElement>(null)
  const urlRef = useRef<HTMLSpanElement>(null)
  const tagRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const orbit = orbitRef.current
    const ring = ringRef.current
    const press = pressRef.current
    const dot = dotRef.current
    const pill = pillRef.current
    const titleEl = titleRef.current
    const urlEl = urlRef.current
    const tag = tagRef.current
    if (!orbit || !ring || !press || !dot || !pill || !titleEl || !urlEl || !tag) return

    const root = document.documentElement
    let orbitEnabled = false
    let latest: PointerFrame | null = null

    let lastTarget: Element | null | undefined
    let target: CursorTarget = resolveCursorTarget(null)
    let orbitOn = false
    let pillVisible = false
    let tagVisible = false
    let tagText = ""
    let halfW = 100
    let halfH = 30
    let seenPresses: number | null = null
    let scrolling = false
    let scrollTimer = 0

    // Anel: posição desenhada (rx, ry) e destino (tx, ty).
    let rx = 0
    let ry = 0
    let tx = 0
    let ty = 0
    let raf = 0
    let last = 0

    const place = (el: HTMLElement, x: number, y: number) => {
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
    }
    const tick = (now: number) => {
      raf = 0
      const dt = Math.min(now - last, 64)
      last = now
      // Mesma sensação a 60, 120 ou 144 Hz.
      const k = 1 - Math.pow(1 - RING_FOLLOW, dt / 16.667)
      rx += (tx - rx) * k
      ry += (ty - ry) * k
      const settled = Math.abs(tx - rx) < 0.1 && Math.abs(ty - ry) < 0.1
      if (settled) {
        rx = tx
        ry = ty
      }
      place(ring, rx, ry)
      if (!settled) raf = requestAnimationFrame(tick)
    }

    const setOrbit = (next: boolean) => {
      if (next === orbitOn) return
      orbitOn = next
      orbit.dataset.on = String(next)
      root.classList.toggle("has-orbit", next)
    }
    const setPill = (next: boolean) => {
      if (next === pillVisible) return
      pillVisible = next
      pill.dataset.visible = String(next)
    }
    const setTag = (text: string | null) => {
      if (text !== null && text !== tagText) {
        tagText = text
        tag.textContent = text
      }
      const next = text !== null
      if (next === tagVisible) return
      tagVisible = next
      tag.dataset.visible = String(next)
    }
    const hideAll = () => {
      setOrbit(false)
      setPill(false)
      setTag(null)
    }

    const onTargetChange = () => {
      orbit.dataset.kind = target.kind
      if (target.kind === "open") {
        titleEl.textContent = target.title ?? "Abrir site"
        urlEl.textContent = hostOf(target.href)
        halfW = pill.offsetWidth / 2
        halfH = pill.offsetHeight / 2
      }
    }

    const apply = (f: PointerFrame) => {
      if (seenPresses === null) seenPresses = f.presses
      if (!f.inside) {
        hideAll()
        return
      }
      if (f.target !== lastTarget) {
        lastTarget = f.target
        target = resolveCursorTarget(f.target)
        onTargetChange()
      }
      const { x, y } = f
      const w = window.innerWidth
      const h = window.innerHeight

      // Red Orbit: só com movimento permitido e fora de campos de texto.
      const wantOrbit = orbitEnabled && target.kind !== "native"
      const cx = Math.min(Math.max(x, RING_MARGIN), w - RING_MARGIN)
      const cy = Math.min(Math.max(y, RING_MARGIN), h - RING_MARGIN)
      if (wantOrbit && !orbitOn) {
        // Nasce sob o ponteiro, sem deslizar desde a posição antiga.
        rx = cx
        ry = cy
        place(ring, rx, ry)
      }
      setOrbit(wantOrbit)
      if (wantOrbit) {
        place(dot, x, y)
        tx = cx
        ty = cy
        if (!raf) {
          last = performance.now()
          raf = requestAnimationFrame(tick)
        }
        if (f.presses !== seenPresses) {
          seenPresses = f.presses
          if (target.kind !== "open") {
            press.animate(
              [{ scale: "1" }, { scale: ".7", offset: 0.35 }, { scale: "1" }],
              { duration: 300, easing: "cubic-bezier(.16, 1, .3, 1)" },
            )
          }
        }
      } else seenPresses = f.presses

      // Cartão "Abrir site": mantido inteiro dentro da janela.
      if (target.kind === "open" && !scrolling) {
        const px = Math.min(Math.max(x, halfW + EDGE), w - halfW - EDGE)
        const py = Math.min(Math.max(y, halfH + EDGE), h - halfH - EDGE)
        pill.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%)`
        setPill(true)
      } else setPill(false)

      // Indicador textual: à direita e abaixo do cursor; vira para a esquerda
      // ou para cima perto das bordas.
      if (target.kind === "label" && !scrolling) {
        const gap = wantOrbit ? 32 : 18
        const flipX = x > w - 170
        const flipY = y > h - 64
        const ox = flipX ? -gap + 2 : gap
        const oy = flipY ? -gap + 4 : gap - 4
        tag.style.transform = `translate3d(${x + ox}px, ${y + oy}px, 0) translate(${flipX ? "-100%" : "0"}, ${flipY ? "-100%" : "0"})`
        setTag(target.label)
      } else setTag(null)
    }

    const onFrame = (f: PointerFrame) => {
      latest = f
      apply(f)
    }

    // Ao rolar, o que está sob o ponteiro muda sem o ponteiro se mover:
    // o cartão e o rótulo saem e voltam quando a rolagem para.
    const onScroll = () => {
      scrolling = true
      setPill(false)
      setTag(null)
      window.clearTimeout(scrollTimer)
      scrollTimer = window.setTimeout(() => {
        scrolling = false
        if (!latest || !latest.inside) return
        const under = document.elementFromPoint(latest.x, latest.y)
        if (under) latest.target = under
        apply(latest)
      }, SCROLL_IDLE)
    }

    let unsubscribeBus: (() => void) | null = null
    const start = () => {
      root.classList.add("has-open-cursor")
      window.addEventListener("scroll", onScroll, { passive: true })
      unsubscribeBus = subscribePointer(onFrame)
    }
    const stop = () => {
      unsubscribeBus?.()
      unsubscribeBus = null
      window.removeEventListener("scroll", onScroll)
      window.clearTimeout(scrollTimer)
      scrolling = false
      root.classList.remove("has-open-cursor")
      hideAll()
      lastTarget = undefined
      seenPresses = null
      latest = null
    }

    const stopFine = watchQuery(FINE_POINTER_QUERY, (fine) => {
      if (fine && !unsubscribeBus) start()
      if (!fine && unsubscribeBus) stop()
    })
    const stopOrbitQuery = watchQuery(ORBIT_QUERY, (enabled) => {
      orbitEnabled = enabled
      if (!enabled) setOrbit(false)
      else if (latest) apply(latest)
    })

    return () => {
      stopFine()
      stopOrbitQuery()
      if (unsubscribeBus) stop()
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      root.classList.remove("has-orbit")
    }
  }, [])

  return (
    <>
      <div ref={orbitRef} className="orbit" data-on="false" data-kind="default" aria-hidden="true">
        <div ref={ringRef} className="orbit-ring">
          <div ref={pressRef} className="orbit-press">
            <div className="orbit-body" />
          </div>
        </div>
        <div ref={dotRef} className="orbit-dot" />
      </div>
      <div ref={tagRef} className="cursor-tag" data-visible="false" aria-hidden="true" />
      <div ref={pillRef} className="open-cursor" data-visible="false" aria-hidden="true">
        <span className="open-cursor-icon">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" focusable="false">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </span>
        <span className="open-cursor-text">
          <span className="open-cursor-label">Abrir site</span>
          <span ref={titleRef} className="open-cursor-title" />
          <span ref={urlRef} className="open-cursor-url" />
        </span>
      </div>
    </>
  )
}
