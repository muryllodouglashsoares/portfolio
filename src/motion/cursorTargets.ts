/**
 * Regras compartilhadas do cursor: o que há sob o ponteiro e como cada
 * cursor (Red Orbit, cartão "Abrir site", rastro) deve reagir. Fica em um só
 * lugar para que os três concordem sobre o que é "interativo".
 *
 * Os elementos declaram a intenção por atributo, nunca por seletor frágil:
 * - `data-cursor="open"`: cartão contextual que substitui o cursor (OpenCursor);
 * - `data-cursor-label="Explorar"`: rótulo curto ao lado do cursor;
 * - `data-cursor="native"`: devolve o cursor do sistema a uma área inteira.
 */

/** Elementos clicáveis: o cursor reage (aumenta e ganha preenchimento). */
export const CURSOR_INTERACTIVE =
  'a[href], button, summary, input:is([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"], [type="image"]), [role="button"], [role="link"], [role="tab"], [role="menuitem"], label[for], [data-cursor], [data-cursor-label]'

/**
 * Onde o cursor do sistema precisa continuar: campos de texto (I-beam e
 * caret), seleções de formulário e áreas marcadas com `data-cursor="native"`.
 */
export const CURSOR_NATIVE =
  'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]):not([type="file"]):not([type="image"]), textarea, select, [contenteditable]:not([contenteditable="false"]), [data-cursor="native"]'

export type CursorKind =
  /** Navegação normal: anel pequeno e ponto central. */
  | "default"
  /** Link ou botão: anel maior com preenchimento translúcido. */
  | "link"
  /** Link/botão com rótulo (`data-cursor-label`): expansão maior e indicador textual. */
  | "label"
  /** Cartão "Abrir site" no lugar do cursor: o Red Orbit se recolhe. */
  | "open"
  /** Campo de texto ou área nativa: o cursor do sistema volta. */
  | "native"

/** Menor alvo (px) que comporta o indicador textual sem cobrir o conteúdo. */
export const LABEL_MIN = { width: 72, height: 28 } as const

export type CursorTarget = {
  kind: CursorKind
  /** Elemento que decidiu o estado (para saber se o alvo mudou). */
  el: Element | null
  /** Texto do indicador, só em `label` e só se o alvo for grande o bastante. */
  label: string | null
  /** Dados do cartão, só em `open`. */
  title: string | null
  href: string | null
}

const DEFAULT_TARGET: CursorTarget = { kind: "default", el: null, label: null, title: null, href: null }

/** Lê o estado do cursor para o elemento sob o ponteiro. */
export function resolveCursorTarget(target: Element | null): CursorTarget {
  if (!target) return DEFAULT_TARGET
  if (target.closest(CURSOR_NATIVE)) return { ...DEFAULT_TARGET, kind: "native", el: target.closest(CURSOR_NATIVE) }
  const open = target.closest('[data-cursor="open"]')
  if (open) {
    return {
      kind: "open",
      el: open,
      label: null,
      title: open.getAttribute("data-cursor-title"),
      href: open.getAttribute("href"),
    }
  }
  const labelled = target.closest("[data-cursor-label]")
  if (labelled) {
    const text = labelled.getAttribute("data-cursor-label")
    const rect = labelled.getBoundingClientRect()
    const roomy = rect.width >= LABEL_MIN.width && rect.height >= LABEL_MIN.height
    return text && roomy
      ? { ...DEFAULT_TARGET, kind: "label", el: labelled, label: text }
      : { ...DEFAULT_TARGET, kind: "link", el: labelled }
  }
  const interactive = target.closest(CURSOR_INTERACTIVE)
  if (interactive && !interactive.matches(":disabled")) return { ...DEFAULT_TARGET, kind: "link", el: interactive }
  return DEFAULT_TARGET
}
