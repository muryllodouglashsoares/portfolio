import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { TECH_TO_PROJECTS } from "../data/techNetwork"
import { REDUCED_QUERY, watchQuery } from "../motion/prefs"
import { subscribeScroll } from "../motion/scrollBus"

/** Tecnologias organizadas por categoria (conteúdo real do portfólio). */
const stack = [
  [
    "01",
    "Frontend",
    "Interfaces tipadas, acessíveis e adaptáveis.",
    ["React", "TypeScript", "JavaScript", "Tailwind CSS", "TanStack Start", "Three.js"],
  ],
  [
    "02",
    "Backend & dados",
    "APIs, autorização e modelagem relacional.",
    ["Node.js", "Python", "FastAPI", "Fastify", "PostgreSQL", "Prisma", "Firebase", "SQLite"],
  ],
  [
    "03",
    "Desktop",
    "Aplicações locais com foco em segurança.",
    ["Rust", "Tauri", "Git CLI", "Tesseract OCR"],
  ],
  [
    "04",
    "Qualidade & entrega",
    "Testes, automação e publicação contínua.",
    ["Vitest", "pytest", "Playwright", "Docker", "GitHub Actions", "Cloudflare"],
  ],
] as const

/** Tecnologias principais para as barras horizontais, ordenadas por nº real de projetos em TECH_TO_PROJECTS. */
const FEATURED_BAR_TECHS = [
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Vitest",
  "Cloudflare",
  "Rust",
  "Firebase",
  "Fastify",
] as const

function levelLabel(projectCount: number): string {
  if (projectCount >= 4) return "Uso recorrente"
  if (projectCount >= 2) return "Aplicado em projetos"
  return "Base aplicada"
}

export function StackExplorer() {
  const listRef = useRef<HTMLDivElement>(null)
  const barsRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [manualOverride, setManualOverride] = useState(false)
  const [barsVisible, setBarsVisible] = useState(false)
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(REDUCED_QUERY).matches : false,
  )

  useEffect(() => {
    return watchQuery(REDUCED_QUERY, (isReduced) => {
      setReduced(isReduced)
      if (isReduced) setBarsVisible(true)
    })
  }, [])

  // Seleção 01..04 guiada pela rolagem via scrollBus (seção 5 do MOTION_SPEC).
  useEffect(() => {
    const el = listRef.current
    if (!el || reduced || manualOverride) return

    return subscribeScroll(({ vh }) => {
      const rect = el.getBoundingClientRect()
      if (rect.bottom < 0 || rect.top > vh) return
      const progress = Math.min(0.999, Math.max(0, (vh * 0.65 - rect.top) / Math.max(rect.height, 1)))
      const next = Math.min(stack.length - 1, Math.floor(progress * stack.length))
      setActiveIndex((prev) => (prev === next ? prev : next))
    })
  }, [reduced, manualOverride])

  // Disparo único das barras ao entrar na viewport.
  useEffect(() => {
    const el = barsRef.current
    if (!el || reduced) {
      setBarsVisible(true)
      return
    }
    if (!("IntersectionObserver" in window)) {
      setBarsVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setBarsVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [reduced])

  const barItems = useMemo(() => {
    const items = FEATURED_BAR_TECHS.map((name) => {
      const count = TECH_TO_PROJECTS[name]?.length ?? 0
      return {
        name,
        count,
        level: levelLabel(count),
      }
    }).filter((item) => item.count > 0)
    const maxCount = Math.max(...items.map((i) => i.count), 1)
    return items.map((item) => ({
      ...item,
      ratio: Math.max(0.24, item.count / maxCount),
    }))
  }, [])

  const activeArea = stack[activeIndex]

  return (
    <div className="eng-showcase">
      {/* Seção 5: Lista 01..04 com item ativo sólido e inativos em contorno */}
      <div ref={listRef} className="eng-areas-wrap">
        <span className="eng-side-label eng-side-left" aria-hidden="true">
          áreas de
        </span>
        <span className="eng-side-label eng-side-right" aria-hidden="true">
          atuação.
        </span>

        <div className="eng-areas-list" role="tablist" aria-label="Áreas de engenharia">
          {stack.map(([number, title], index) => {
            const isActive = index === activeIndex
            return (
              <button
                key={title}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`eng-panel-${number}`}
                className="eng-area-btn display-giant"
                data-active={isActive}
                onClick={() => {
                  setManualOverride(true)
                  setActiveIndex(index)
                }}
              >
                <span>{number}.</span> {title}
              </button>
            )
          })}
        </div>

        <div
          id={`eng-panel-${activeArea[0]}`}
          role="tabpanel"
          className="eng-area-detail"
        >
          <p className="eng-area-note">{activeArea[2]}</p>
          <ul className="stack-items" aria-label={`Tecnologias de ${activeArea[1]}`}>
            {activeArea[3].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Seções 7 & 9: Barras horizontais em gradiente baseadas nos projetos reais (sem % inventadas) */}
      <div
        ref={barsRef}
        className="eng-bars-stage"
        data-visible={barsVisible}
      >
        <svg className="eng-topo-bg" viewBox="0 0 1200 420" aria-hidden="true" focusable="false">
          <path d="M-40 80 C 220 20, 420 180, 680 90 C 900 15, 1080 140, 1260 60" />
          <path d="M-40 160 C 240 90, 460 250, 740 160 C 960 90, 1100 220, 1260 150" />
          <path d="M-40 250 C 200 190, 440 330, 720 250 C 940 190, 1080 310, 1260 240" />
          <path d="M-40 340 C 220 280, 460 400, 760 330 C 980 280, 1120 380, 1260 330" />
        </svg>

        <div className="eng-bars-header">
          <h3 className="eng-bars-title display-giant">
            {"Minhas Skills".split("").map((ch, idx) => (
              <span
                key={idx}
                className="eng-char"
                style={{ "--ci": idx } as CSSProperties}
              >
                {ch === " " ? "\u00A0" : ch}
              </span>
            ))}
          </h3>
          <p className="eng-bars-caption">
            Presença comprovada nos projetos do portfólio (sem porcentagens arbitrárias).
          </p>
        </div>

        <ul className="eng-bars-list" aria-label="Tecnologias por presença em projetos reais">
          {barItems.map((bar, index) => (
            <li
              key={bar.name}
              className="eng-bar-row"
              style={
                {
                  "--bar-scale": bar.ratio,
                  "--bi": index,
                } as CSSProperties
              }
            >
              <div className="eng-bar-track">
                <div className="eng-bar-fill">
                  <span className="eng-bar-name">{bar.name}</span>
                  <span className="eng-bar-level">{bar.level}</span>
                </div>
              </div>
              <span className="eng-bar-count">
                {bar.count} {bar.count === 1 ? "projeto" : "projetos"}
              </span>
            </li>
          ))}
        </ul>

        <div className="eng-bars-axis" aria-hidden="true">
          <span>Base aplicada</span>
          <span>Aplicado em projetos</span>
          <span>Uso recorrente</span>
        </div>
      </div>

      {/* Inventário completo por categoria */}
      <div className="stack-table reveal-item">
        {stack.map(([number, title, note, items]) => (
          <div className="stack-row" key={title}>
            <span className="stack-number">{number}</span>
            <div className="stack-title">
              <h3>{title}</h3>
              <p>{note}</p>
            </div>
            <ul className="stack-items" aria-label={`Tecnologias de ${title}`}>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
