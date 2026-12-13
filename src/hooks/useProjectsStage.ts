import { useEffect, useLayoutEffect, useRef, type RefObject } from "react"
import { documentTop } from "../motion/geometry"
import { subscribeScroll, requestScrollFrame } from "../motion/scrollBus"
import { isSmoothScrollActive, scrollToY } from "../motion/smoothScroll"

/**
 * Palco de projetos guiado pela rolagem vertical (sem scroll hijacking: é a
 * rolagem nativa, só reinterpretada).
 *
 * O container externo (`outer`) é alto: `100svh + introdução + percurso + folga`.
 * Dentro dele o palco (`stage`) fica `sticky` com 100svh. A posição de rolagem
 * dentro do container vira duas fases:
 *
 *   introdução  (0 → INTRO_VH · altura da janela)
 *       tela preta → a faixa roxa/rosa emerge e cresce até a viewport inteira
 *       → o título acopla no canto → a trilha de cards entra pela direita.
 *       O progresso `u` (0…1) é traduzido em variáveis CSS do palco
 *       (`--pj-title`, `--pj-band`, …). Só `transform` e `opacity` as leem.
 *   percurso    (largura da trilha − largura da janela)
 *       1 px de rolagem = 1 px de deslocamento horizontal. A trilha recebe
 *       `translate3d` direto; nada mais é escrito por quadro além da barra de
 *       progresso e do contador (quando o número muda).
 *   folga       (TAIL_VH · altura da janela)
 *       o último projeto descansa um instante antes de o palco soltar e a
 *       página seguir normalmente.
 *
 * Custo:
 * - um assinante do `scrollBus` (um listener passivo e um quadro para a página
 *   inteira); nada é lido do layout por quadro: o layout é medido em cache e só
 *   é remedido quando o corpo ou a janela mudam de tamanho;
 * - cada variável só é escrita quando o valor muda.
 *
 * Também devolve `goTo`, usado por links `#projeto-…` (linha do tempo), pela
 * URL de abertura e pelo foco via teclado: como a trilha é movida por
 * transform, o navegador não rolaria até um card fora da tela sozinho.
 */

/** Distância de rolagem da introdução, em alturas de janela. */
const INTRO_VH = 1.2
/** Pausa no último projeto antes de o palco soltar, em alturas de janela. */
const TAIL_VH = 0.22
/** Altura da faixa quando ela emerge (px), a mesma ordem de grandeza do banner original. */
const BAND_START_PX = 320

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const smooth = (a: number, b: number, value: number) => {
  const t = clamp01((value - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const round = (value: number) => Math.round(value * 1000) / 1000

type Options = {
  /** Modo fixado ligado (janela grande e movimento permitido). */
  enabled: boolean
  /** Congela a medição (ex.: diálogo aberto, que tira a barra de rolagem da página). */
  paused: boolean
  count: number
  outerRef: RefObject<HTMLElement | null>
  stageRef: RefObject<HTMLElement | null>
  trackRef: RefObject<HTMLElement | null>
  decoRef: RefObject<HTMLElement | null>
  meterFillRef: RefObject<HTMLElement | null>
  meterTextRef: RefObject<HTMLElement | null>
  /** ids de âncora (`projeto-slug`) na ordem dos projetos */
  anchors: readonly string[]
}

export function useProjectsStage({
  enabled,
  paused,
  count,
  outerRef,
  stageRef,
  trackRef,
  decoRef,
  meterFillRef,
  meterTextRef,
  anchors,
}: Options) {
  const pausedRef = useRef(paused)
  const goToRef = useRef<(index: number, immediate?: boolean) => void>(() => {})
  const measureRef = useRef<() => void>(() => {})

  // Enquanto o diálogo está aberto a medição fica congelada (ele tira a barra
  // de rolagem da página e a largura muda); ao fechar, remede uma vez.
  useEffect(() => {
    pausedRef.current = paused
    if (!paused) measureRef.current()
  }, [paused])

  useLayoutEffect(() => {
    const outer = outerRef.current
    const stage = stageRef.current
    const track = trackRef.current
    if (!enabled || !outer || !stage || !track) return

    const items = Array.from(track.children) as HTMLElement[]
    const deco = decoRef.current
    const meterFill = meterFillRef.current
    const meterText = meterTextRef.current

    let top = 0
    let vh = 1
    let intro = 1
    let maxX = 0
    let total = 1
    let band0 = 0.3
    let stops: number[] = []

    const lastVar = new Map<string, string>()
    const setVar = (name: string, value: number) => {
      const text = String(round(value))
      if (lastVar.get(name) === text) return
      lastVar.set(name, text)
      stage.style.setProperty(name, text)
    }
    let lastX = Number.NaN
    let lastIndex = -1
    let lastFill = Number.NaN

    const measure = () => {
      if (pausedRef.current) return
      vh = stage.offsetHeight || window.innerHeight
      const vw = stage.clientWidth
      const pad = Number.parseFloat(getComputedStyle(track).paddingLeft) || 0
      const last = items[items.length - 1]
      const content = last ? last.offsetLeft + last.offsetWidth + pad : vw
      maxX = Math.max(content - vw, 0)
      intro = INTRO_VH * vh
      total = intro + maxX + TAIL_VH * vh
      band0 = Math.min(0.6, BAND_START_PX / vh)
      // Posição de rolagem em que cada card fica alinhado ao início da trilha.
      stops = items.map((item) => Math.min(Math.max(item.offsetLeft - pad, 0), maxX))
      outer.style.setProperty("--pj-scroll", `${Math.round(intro + maxX + TAIL_VH * vh)}px`)
      top = documentTop(outer)
      lastX = Number.NaN
      requestScrollFrame()
    }

    const apply = (y: number) => {
      const rel = y - top
      const u = clamp01(rel / intro)
      const x = Math.min(Math.max(rel - intro, 0), maxX)

      // Introdução: cada canal tem a sua janela de tempo dentro de `u`.
      setVar("--pj-title", smooth(0.03, 0.24, u))
      setVar("--pj-band-o", smooth(0.14, 0.24, u))
      const grow = smooth(0.2, 0.6, u)
      setVar("--pj-band", band0 + (1 - band0) * grow)
      // A decoração surge com a faixa cheia e recua quando o título acopla.
      setVar("--pj-deco", smooth(0.5, 0.66, u) * (1 - 0.5 * smooth(0.6, 0.9, u)))
      setVar("--pj-aux", smooth(0.2, 0.32, u) * (1 - smooth(0.58, 0.7, u)))
      setVar("--pj-dock", smooth(0.58, 0.84, u))
      setVar("--pj-enter", smooth(0.7, 1, u))

      // Percurso horizontal.
      if (x !== lastX) {
        lastX = x
        track.style.transform = `translate3d(${-x.toFixed(2)}px, 0, 0)`
        const progress = maxX > 0 ? x / maxX : 1
        if (deco) deco.style.transform = `translate3d(${(-progress * 72).toFixed(2)}px, 0, 0)`
        const fill = Math.round(progress * 1000) / 1000
        if (meterFill && fill !== lastFill) {
          lastFill = fill
          meterFill.style.transform = `scaleX(${fill})`
        }
        const index = Math.round(progress * (count - 1))
        if (index !== lastIndex) {
          lastIndex = index
          if (meterText) meterText.textContent = `${String(index + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`
        }
      }
    }

    measureRef.current = measure
    measure()
    const unsubscribe = subscribeScroll(({ y }) => apply(y))

    const resize = new ResizeObserver(measure)
    resize.observe(document.body)
    resize.observe(stage)
    window.addEventListener("load", measure)
    document.fonts?.ready.then(measure).catch(() => {})

    const goTo = (index: number, immediate = false) => {
      const clamped = Math.min(Math.max(index, 0), count - 1)
      const target = top + intro + (stops[clamped] ?? 0)
      const pinned = window.scrollY >= top && window.scrollY <= top + total
      if (immediate || pinned || !isSmoothScrollActive()) {
        scrollToY(target, { immediate: true })
      } else {
        // De fora do palco: rolagem suave até a entrada e só então o projeto,
        // para o visitante não atravessar a introdução inteira de uma vez.
        scrollToY(top, { onComplete: () => scrollToY(target, { immediate: true }) })
      }
    }
    goToRef.current = goTo

    // Links para um projeto específico (linha do tempo): em vez de rolar até o
    // elemento (que está deslocado pela trilha), vai à posição dele.
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return
      const link = (event.target as Element | null)?.closest?.('a[href^="#projeto-"]')
      const id = link?.getAttribute("href")?.slice(1)
      const index = id ? anchors.indexOf(id) : -1
      if (index < 0) return
      event.preventDefault()
      goTo(index)
      history.replaceState(null, "", `#${id}`)
    }
    document.addEventListener("click", onClick)

    // Foco por teclado em um card fora de vista (ou antes de a trilha entrar,
    // na introdução): traz o card para a tela.
    const isIntroOpen = () => window.scrollY - top < intro * 0.7
    const onFocusIn = (event: FocusEvent) => {
      const item = (event.target as Element | null)?.closest<HTMLElement>("[data-pj-index]")
      if (!item) return
      const rect = item.getBoundingClientRect()
      if (rect.left >= 0 && rect.right <= window.innerWidth && !isIntroOpen()) return
      goTo(Number(item.dataset.pjIndex), true)
    }
    outer.addEventListener("focusin", onFocusIn)

    // Abertura direta em /#projeto-…
    const hashIndex = anchors.indexOf(location.hash.slice(1))
    if (hashIndex >= 0) goTo(hashIndex, true)

    return () => {
      unsubscribe()
      resize.disconnect()
      window.removeEventListener("load", measure)
      document.removeEventListener("click", onClick)
      outer.removeEventListener("focusin", onFocusIn)
      for (const name of lastVar.keys()) stage.style.removeProperty(name)
      track.style.removeProperty("transform")
      deco?.style.removeProperty("transform")
      outer.style.removeProperty("--pj-scroll")
      goToRef.current = () => {}
      measureRef.current = () => {}
    }
  }, [enabled, count, outerRef, stageRef, trackRef, decoRef, meterFillRef, meterTextRef, anchors])

  return { goTo: (index: number, immediate?: boolean) => goToRef.current(index, immediate) }
}
