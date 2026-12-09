/**
 * Um único listener de movimento do ponteiro (mouse/caneta), agrupado por
 * quadro, para os efeitos que seguem o cursor pela página (botões magnéticos e
 * rastro). Em toque ele nem é registrado.
 *
 * Quem assina recebe a última posição e `inside` (se o ponteiro está dentro da
 * janela). O listener some quando o último assinante sai.
 *
 * Além do movimento, o barramento acompanha o botão primário (`pressed` e o
 * contador `presses`, que sobe a cada pressionar mesmo que o clique termine
 * antes do próximo quadro) e a saída do ponteiro da janela (inclusive quando
 * a janela perde o foco ou o toque assume o controle). Todos os efeitos do
 * cursor (Red Orbit, cartão contextual, rastro, botões magnéticos) leem daqui.
 */
export type PointerFrame = {
  x: number
  y: number
  inside: boolean
  /** Elemento sob o ponteiro no último movimento. */
  target: Element | null
  /** Botão primário pressionado agora. */
  pressed: boolean
  /** Quantas vezes o botão primário foi pressionado (só cresce). */
  presses: number
}
type Subscriber = (frame: PointerFrame) => void

const subscribers = new Set<Subscriber>()
const frame: PointerFrame = { x: -1, y: -1, inside: false, target: null, pressed: false, presses: 0 }
let raf = 0
let bound = false

const run = () => {
  raf = 0
  subscribers.forEach((subscriber) => subscriber(frame))
}
const schedule = () => {
  if (!raf) raf = window.requestAnimationFrame(run)
}
const isFine = (event: PointerEvent) => event.pointerType === "mouse" || event.pointerType === "pen"
/** O toque assumiu o controle (telas híbridas): o ponteiro fino deixa de valer. */
const yieldToTouch = () => {
  if (!frame.inside && !frame.pressed) return
  frame.inside = false
  frame.pressed = false
  schedule()
}
const onMove = (event: PointerEvent) => {
  if (!isFine(event)) return yieldToTouch()
  frame.x = event.clientX
  frame.y = event.clientY
  frame.inside = true
  frame.target = event.target instanceof Element ? event.target : null
  schedule()
}
const onDown = (event: PointerEvent) => {
  if (!isFine(event)) return yieldToTouch()
  if (event.button !== 0) return
  frame.x = event.clientX
  frame.y = event.clientY
  frame.inside = true
  frame.target = event.target instanceof Element ? event.target : null
  frame.pressed = true
  frame.presses += 1
  schedule()
}
const onUp = () => {
  if (!frame.pressed) return
  frame.pressed = false
  schedule()
}
const onLeave = () => {
  frame.inside = false
  frame.pressed = false
  schedule()
}
/** `pointerleave` no documento nem sempre dispara; `mouseout` sem destino é a saída da janela. */
const onOut = (event: MouseEvent) => {
  if (!event.relatedTarget) onLeave()
}

export function subscribePointer(subscriber: Subscriber): () => void {
  subscribers.add(subscriber)
  if (!bound) {
    bound = true
    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onDown, { passive: true })
    window.addEventListener("pointerup", onUp, { passive: true })
    window.addEventListener("pointercancel", onUp, { passive: true })
    document.addEventListener("pointerleave", onLeave)
    document.addEventListener("mouseout", onOut)
    window.addEventListener("blur", onLeave)
  }
  return () => {
    subscribers.delete(subscriber)
    if (!subscribers.size && bound) {
      bound = false
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      document.removeEventListener("pointerleave", onLeave)
      document.removeEventListener("mouseout", onOut)
      window.removeEventListener("blur", onLeave)
      if (raf) window.cancelAnimationFrame(raf)
      raf = 0
      frame.inside = false
      frame.pressed = false
    }
  }
}
