import { useEffect, useRef } from "react"
import { REDUCED_QUERY } from "../motion/prefs"
import { MD_ACCENT, MD_BOUNDS, MD_D, MD_M } from "./brand/mdGeometry"

/**
 * Matriz de pontos do encerramento (Canvas).
 *
 * A matriz é o pano de fundo do Contato e tem duas funções, nenhuma decorativa
 * por si só:
 *  1. Revela a marca do portfólio. Os pontos que formam o monograma MD (o mesmo
 *     do logotipo) acendem em vermelho, em uma varredura única da esquerda para a
 *     direita, quando o título entra na tela (`revealed`).
 *  2. Responde ao cursor: perto dele os pontos crescem, acendem e recuam alguns
 *     pixels, como uma lente. Só com mouse; o toque não recebe lente.
 *
 * Por que Canvas: são ~2 mil pontos. Em DOM seriam 2 mil nós com estilos
 * próprios; aqui é um único elemento e um desenho por quadro.
 *
 * Desempenho: o laço de quadros só existe enquanto algo muda (varredura inicial
 * ou lente se acomodando), só com a seção visível, e se encerra sozinho. Os
 * pontos neutros são desenhados em um único caminho. Em movimento reduzido
 * desenha um quadro final estático, sem lente nem varredura.
 */

type Dot = {
  x: number
  y: number
  /** 0 … 1: o quanto o ponto pertence ao monograma. */
  glyph: number
  /** 0 … 1: quando, na varredura, o ponto acende. */
  delay: number
}

const TAU = Math.PI * 2
const LENS_RADIUS = 130
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

export function ContactDotMatrix({ revealed }: { revealed: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const revealedRef = useRef(revealed)
  const kickRef = useRef<() => void>(() => {})

  useEffect(() => {
    revealedRef.current = revealed
    kickRef.current()
  }, [revealed])

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    const ctx = canvas?.getContext("2d")
    if (!canvas || !host || !ctx) return

    const root = document.documentElement
    const [red, green, blue] = (
      getComputedStyle(root).getPropertyValue("--red-rgb").trim() || "229 57 53"
    )
      .split(/[\s,]+/)
      .map(Number)
    const redA = (a: number) => `rgba(${red},${green},${blue},${a})`

    const reducedMotion = () =>
      window.matchMedia(REDUCED_QUERY).matches || root.dataset.effects === "reduced"
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)")

    let width = 0
    let height = 0
    let ratio = 1
    let gap = 24
    let radius = 1.2
    let dots: Dot[] = []
    let reveal = 0
    let revealStart = -1 // -1 aguardando, -2 pedido, ≥ 0 em curso
    const lens = { x: -9999, y: -9999, strength: 0, target: 0 }
    let frame = 0
    let visible = false
    let disposed = false

    /** Posiciona os pontos e descobre quais formam o MD amostrando o próprio traçado. */
    const build = () => {
      const rect = host.getBoundingClientRect()
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)

      gap = width < 700 ? 18 : width < 1200 ? 22 : 26
      radius = width < 700 ? 1 : 1.25
      const cols = Math.floor(width / gap) + 1
      const rows = Math.floor(height / gap) + 1
      const offsetX = (width - (cols - 1) * gap) / 2
      const offsetY = (height - (rows - 1) * gap) / 2

      // O monograma é desenhado em uma tela minúscula (1 px = 1 ponto) e lida de volta.
      const probe = document.createElement("canvas")
      // Grade com o dobro de resolução: as diagonais e vãos do MD precisam dela.
      const fineCols = cols * 2 - 1
      const fineRows = rows * 2 - 1
      probe.width = fineCols
      probe.height = fineRows
      const probeCtx = probe.getContext("2d", { willReadFrequently: true })
      const glyph = new Uint8ClampedArray(fineCols * fineRows)
      const narrow = width < 768
      const centerRow = (narrow ? 0.3 : 0.34) * rows
      if (probeCtx) {
        const markWidth = (narrow ? 0.62 : 0.22) * cols
        const scale = markWidth / MD_BOUNDS.width
        probeCtx.scale(2, 2)
        probeCtx.translate(
          cols - 1 - markWidth,
          centerRow - (MD_BOUNDS.height * scale) / 2,
        )
        probeCtx.scale(scale, scale)
        probeCtx.translate(-MD_BOUNDS.x, -MD_BOUNDS.y)
        probeCtx.fillStyle = "#fff"
        probeCtx.fill(new Path2D(MD_M + MD_D + MD_ACCENT))
        const pixels = probeCtx.getImageData(0, 0, fineCols, fineRows).data
        for (let i = 0; i < glyph.length; i++) glyph[i] = pixels[i * 4 + 3]
      }

      dots = []
      for (let row = 0; row < fineRows; row++) {
        for (let col = 0; col < fineCols; col++) {
          const g = glyph[row * fineCols + col] / 255
          // Pontos intermediários só existem dentro do monograma.
          const base = row % 2 === 0 && col % 2 === 0
          if (!base && g < 0.5) continue
          dots.push({
            x: offsetX + (col / 2) * gap,
            y: offsetY + (row / 2) * gap,
            glyph: g < 0.5 ? 0 : g,
            // varredura: da esquerda para a direita, com leve inclinação vertical
            delay: (col / fineCols) * 0.7 + (row / fineRows) * 0.3,
          })
        }
      }
    }

    const draw = () => {
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.clearRect(0, 0, width, height)
      const lensOn = lens.strength > 0.01

      // 1) pontos neutros, fora da lente, em um único caminho
      ctx.fillStyle = "rgba(255,255,255,.1)"
      ctx.beginPath()
      for (const dot of dots) {
        if (dot.glyph > 0) continue
        if (lensOn && Math.hypot(dot.x - lens.x, dot.y - lens.y) < LENS_RADIUS) continue
        ctx.moveTo(dot.x + radius, dot.y)
        ctx.arc(dot.x, dot.y, radius, 0, TAU)
      }
      ctx.fill()

      // 2) Monograma e pontos sob a lente, um a um (poucos)
      for (const dot of dots) {
        const lit = dot.glyph > 0 ? dot.glyph * smoothstep(dot.delay, dot.delay + 0.3, reveal) : 0
        let f = 0
        let dx = 0
        let dy = 0
        if (lensOn) {
          const distance = Math.hypot(dot.x - lens.x, dot.y - lens.y)
          if (distance < LENS_RADIUS) {
            f = smoothstep(0, 1, 1 - distance / LENS_RADIUS) * lens.strength
            // recuo: afasta o ponto do cursor em até 5 px
            if (distance > 0.01) {
              dx = ((dot.x - lens.x) / distance) * 5 * f
              dy = ((dot.y - lens.y) / distance) * 5 * f
            }
          }
        }
        if (dot.glyph === 0 && f === 0) continue
        const alpha = Math.min(1, (dot.glyph > 0 ? 0.1 + lit * 0.4 : 0.1) + f * 0.55)
        ctx.fillStyle = dot.glyph > 0 || f > 0 ? redA(alpha) : "rgba(255,255,255,.1)"
        ctx.beginPath()
        ctx.arc(dot.x + dx, dot.y + dy, radius * (1 + f * 1.2 + lit * 0.35), 0, TAU)
        ctx.fill()
      }
    }

    const tick = (now: number) => {
      frame = 0
      if (revealStart === -2) revealStart = now
      if (revealStart >= 0 && reveal < 1) {
        const t = Math.min(1, (now - revealStart) / 2200)
        reveal = 1 - Math.pow(1 - t, 3)
      }
      lens.strength += (lens.target - lens.strength) * 0.16
      if (Math.abs(lens.target - lens.strength) < 0.01) lens.strength = lens.target
      draw()
      const settling = lens.strength !== lens.target || (revealStart !== -1 && reveal < 0.999)
      if (settling && visible && !disposed) frame = requestAnimationFrame(tick)
    }

    const kick = () => {
      if (disposed) return
      if (reducedMotion()) {
        reveal = revealedRef.current ? 1 : 0
        draw()
        return
      }
      if (revealedRef.current && revealStart === -1) revealStart = -2
      if (!frame && visible) frame = requestAnimationFrame(tick)
    }
    kickRef.current = kick

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return
      const rect = host.getBoundingClientRect()
      lens.x = event.clientX - rect.left
      lens.y = event.clientY - rect.top
      lens.target = 1
      kick()
    }
    const onPointerLeave = () => {
      lens.target = 0
      kick()
    }

    build()
    draw()
    const resize = new ResizeObserver(() => {
      build()
      draw()
    })
    resize.observe(host)

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) kick()
    })
    visibility.observe(host)

    // O campo fica atrás do conteúdo (pointer-events: none): a lente escuta a
    // seção inteira e mede a posição em relação ao campo.
    const zone = host.closest<HTMLElement>(".closing") ?? host
    if (finePointer.matches) {
      zone.addEventListener("pointermove", onPointerMove)
      zone.addEventListener("pointerleave", onPointerLeave)
    }

    return () => {
      disposed = true
      kickRef.current = () => {}
      cancelAnimationFrame(frame)
      resize.disconnect()
      visibility.disconnect()
      zone.removeEventListener("pointermove", onPointerMove)
      zone.removeEventListener("pointerleave", onPointerLeave)
    }
  }, [])

  return <canvas ref={canvasRef} className="contact-field" aria-hidden="true" />
}
