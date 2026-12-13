import { useEffect } from "react"
import Lenis from "lenis"
import { REDUCED_QUERY, watchQuery } from "./prefs"

/**
 * Rolagem suave (Lenis) como camada única de suavização.
 *
 * Integração com o que já existia:
 * - Lenis roda em modo janela: ele só interpola `window.scrollTo`. Cada passo
 *   gera um evento `scroll` nativo, então `scrollBus`, `useScrollReveal`,
 *   `useProjectsStage`, `usePageExperience` e a barra de leitura continuam
 *   lendo `window.scrollY` sem nenhuma mudança e sem um segundo laço de quadros.
 * - O laço de quadros é o `autoRaf` do próprio Lenis, que se suspende quando
 *   não há movimento a interpolar.
 * - Toda rolagem programática (âncoras, voltar ao topo, links para um projeto da galeria)
 *   passa por `scrollToY` / `scrollToElement`, para nunca haver duas rolagens
 *   disputando a mesma posição. Sem Lenis (movimento reduzido), o mesmo
 *   código cai no `scrollTo` nativo.
 *
 * Preserva o controle do visitante: nada de bloqueio, o toque continua nativo
 * (`syncTouch` desligado) e diálogos/menu móvel recebem a roda sem interceptação.
 */

/** Elementos dentro dos quais a roda nunca é suavizada (diálogos, menu móvel). */
const PREVENT_SELECTOR =
  '[data-lenis-prevent], [role="dialog"], [aria-modal="true"], .mobile-nav'

/** Suavização moderada: a roda ganha inércia sem deixar a página "pesada". */
const WHEEL_LERP = 0.12

/** easeOutQuart: arranque firme e pouso longo, bom para saltos de âncora. */
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4)

let instance: Lenis | null = null

export type ScrollOptions = {
  /** Pula a animação (usado pela galeria, onde o palco já está fixo). */
  immediate?: boolean
  onComplete?: () => void
}

/** Há uma instância do Lenis conduzindo a rolagem agora? */
export function isSmoothScrollActive() {
  return instance !== null
}

/** Duração proporcional à distância: saltos curtos são rápidos, longos não arrastam. */
function durationFor(distance: number) {
  return Math.min(1.5, Math.max(0.7, 0.55 + Math.abs(distance) / 5200))
}

/** Rola até uma posição vertical absoluta (px). */
export function scrollToY(y: number, { immediate = false, onComplete }: ScrollOptions = {}) {
  const top = Math.max(0, Math.round(y))
  if (instance) {
    instance.scrollTo(top, {
      immediate,
      duration: durationFor(top - window.scrollY),
      easing: easeOutQuart,
      onComplete: onComplete ? () => onComplete() : undefined,
    })
    return
  }
  window.scrollTo({ top, behavior: "auto" })
  onComplete?.()
}

/**
 * Rola até um elemento respeitando o mesmo cálculo do navegador:
 * `scroll-margin-top` do alvo + `scroll-padding-top` do <html>. Assim o
 * destino da âncora é idêntico ao do CSS (barra de navegação, folga das seções).
 */
export function scrollToElement(element: HTMLElement, options: ScrollOptions = {}) {
  const margin = Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0
  const padding =
    Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  const top = element.getBoundingClientRect().top + window.scrollY - margin - padding
  scrollToY(top, options)
}

/**
 * Âncoras internas (`<a href="#...">`) por delegação, em vez de `anchors: true`
 * do Lenis (que só enxerga links existentes no momento da criação e o menu
 * móvel/galeria montam depois). Fica na `window`, depois dos `document`:
 * quem já tratou o clique (a galeria, para `#projeto-…`) chamou
 * `preventDefault` e aqui é ignorado.
 */
function onAnchorClick(event: MouseEvent) {
  if (!instance || event.defaultPrevented || event.button !== 0) return
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>(
    'a[href^="#"]',
  )
  if (!link || (link.target && link.target !== "_self")) return
  const hash = link.getAttribute("href") ?? ""
  const id = decodeURIComponent(hash.slice(1))
  const target = id ? document.getElementById(id) : document.documentElement
  if (!target) return

  event.preventDefault()
  if (id) scrollToElement(target)
  else scrollToY(0)
  if (location.hash !== hash) history.replaceState(null, "", id ? hash : location.pathname)
  // Navegação por âncora do navegador move o foco; aqui isso é feito à mão
  // (o alvo só recebe foco se já for focável, como o <main> do "pular conteúdo").
  if (id && target.hasAttribute("tabindex")) target.focus({ preventScroll: true })
}

/** Cria o Lenis enquanto o visitante aceita movimento; sem ele, rolagem nativa. */
export function useSmoothScroll() {
  useEffect(() => {
    const create = () => {
      if (instance) return
      instance = new Lenis({
        autoRaf: true,
        lerp: WHEEL_LERP,
        smoothWheel: true,
        wheelMultiplier: 1,
        // Toque nativo: a inércia do sistema é a que o visitante já conhece.
        syncTouch: false,
        anchors: false,
        allowNestedScroll: true,
        prevent: (node) => node.closest(PREVENT_SELECTOR) !== null,
      })
    }
    const destroy = () => {
      instance?.destroy()
      instance = null
    }

    const stop = watchQuery(REDUCED_QUERY, (reduced) => (reduced ? destroy() : create()))
    window.addEventListener("click", onAnchorClick)
    return () => {
      window.removeEventListener("click", onAnchorClick)
      stop()
      destroy()
    }
  }, [])
}
