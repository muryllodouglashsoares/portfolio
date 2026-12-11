import { useId } from "react"
import { MD_ACCENT, MD_BOUNDS, MD_D, MD_M } from "./mdGeometry"

const { x, y, width, height } = MD_BOUNDS

/**
 * Monograma MD. Sempre decorativo: o nome acessível fica no elemento que o
 * envolve (link da marca). O filete claro interno acompanha o relevo da arte
 * original e mantém as peças grafite legíveis sobre o fundo escuro.
 */
export function BrandMark({ size = 28 }: { size?: number }) {
  const id = useId()
  return (
    <svg
      className="brand-mark"
      viewBox={`${x} ${y} ${width} ${height}`}
      width={Math.round((size * width) / height)}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}k`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#2b2b2a" />
          <stop offset="1" stopColor="#131313" />
        </linearGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fb0305" />
          <stop offset="1" stopColor="#cc0103" />
        </linearGradient>
      </defs>
      {[MD_M, MD_D].map((d, index) => (
        <g key={d}>
          <clipPath id={`${id}c${index}`}>
            <path d={d} />
          </clipPath>
          <path d={d} fill={`url(#${id}k)`} />
          <path
            d={d}
            fill="none"
            stroke="#8a8a8e"
            strokeWidth="26"
            clipPath={`url(#${id}c${index})`}
          />
        </g>
      ))}
      <path d={MD_ACCENT} fill={`url(#${id}r)`} />
    </svg>
  )
}
