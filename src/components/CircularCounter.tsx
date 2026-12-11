import { useEffect, useId, useRef, useState } from "react"
import { REDUCED_QUERY, watchQuery } from "../motion/prefs"

/**
 * Contador numérico com texto circular rotativo em SVG <textPath>
 * (Seção 4 do MOTION_SPEC.md).
 *
 * - Contagem animada de 0 até `value` uma única vez ao entrar na viewport.
 * - Em `prefers-reduced-motion` ou `data-effects="reduced"`, exibe o valor
 *   final imediatamente e pausa a rotação da elipse.
 * - O texto rotativo é `aria-hidden="true"` para evitar leitura repetida; o
 *   rótulo acessível aparece uma única vez no DOM.
 */
export function CircularCounter({
  value,
  orbitText,
  label,
}: {
  value: number
  orbitText: string
  label: string
}) {
  const pathId = useId()
  const ref = useRef<HTMLDivElement>(null)
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(REDUCED_QUERY).matches : false,
  )
  const [displayValue, setDisplayValue] = useState(() => (reduced ? value : 0))
  const countedRef = useRef(false)

  useEffect(() => {
    return watchQuery(REDUCED_QUERY, (isReduced) => {
      setReduced(isReduced)
      if (isReduced) {
        countedRef.current = true
        setDisplayValue(value)
      }
    })
  }, [value])

  useEffect(() => {
    const el = ref.current
    if (!el || reduced || countedRef.current) return
    if (!("IntersectionObserver" in window)) {
      setDisplayValue(value)
      return
    }

    let raf = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || countedRef.current) return
        countedRef.current = true
        observer.disconnect()

        const duration = 1100
        const start = performance.now()
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration)
          // ease-out cúbico
          const eased = 1 - Math.pow(1 - t, 3)
          setDisplayValue(Math.round(eased * value))
          if (t < 1) {
            raf = window.requestAnimationFrame(tick)
          } else {
            setDisplayValue(value)
          }
        }
        raf = window.requestAnimationFrame(tick)
      },
      { threshold: 0.35 },
    )

    observer.observe(el)
    return () => {
      observer.disconnect()
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [value, reduced])

  const repeatedText = `${orbitText} · ${orbitText} · `

  return (
    <div ref={ref} className="circ-counter">
      <div className="circ-counter-ring">
        <svg viewBox="0 0 240 240" aria-hidden="true" focusable="false">
          <defs>
            <path
              id={pathId}
              d="M 120, 120 m -92, 0 a 92,92 0 1,1 184,0 a 92,92 0 1,1 -184,0"
            />
          </defs>
          <g className="circ-orbit-spin">
            <text className="circ-orbit-text">
              <textPath href={`#${pathId}`} textLength="564" lengthAdjust="spacing">
                {repeatedText}
              </textPath>
            </text>
          </g>
        </svg>
        <span className="circ-counter-value">{displayValue}</span>
      </div>
      <p className="circ-counter-label">{label}</p>
    </div>
  )
}
