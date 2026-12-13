import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import { ArrowUpRight, Code2 } from "lucide-react"
import { useProjectsStage } from "../../hooks/useProjectsStage"
import { watchQuery } from "../../motion/prefs"
import { ProjectDetailsDialog } from "./ProjectDetailsDialog"
import { categoryLabels, galleryProjects, projectAnchor, type FeaturedProject } from "./projectsData"
import { shotsFor } from "./projectShots"

type ResolvedProject = FeaturedProject & { cover?: string }

const resolved: ResolvedProject[] = galleryProjects.map((project) => ({
  ...project,
  cover: shotsFor(project.slug, project.image)[0],
}))
const anchors = resolved.map((project) => projectAnchor(project.slug))
const pad = (n: number) => String(n).padStart(2, "0")
const TITLE = "Meus Projetos"

/**
 * Palco fixado só quando há espaço e o visitante aceita movimento. Caso
 * contrário (celular, janela muito baixa, prefers-reduced-motion) a mesma
 * lista de cards vira uma faixa com rolagem horizontal nativa (toque,
 * trackpad, barra de rolagem e teclado), sem sticky e sem capturar a rolagem
 * vertical. É a mesma lista de projetos, na mesma ordem.
 */
const PINNED_QUERY =
  "(min-width: 768px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)"

function useGalleryMode() {
  const [mode, setMode] = useState<"pinned" | "swipe">(() =>
    window.matchMedia(PINNED_QUERY).matches ? "pinned" : "swipe",
  )
  useEffect(() => watchQuery(PINNED_QUERY, (matches) => setMode(matches ? "pinned" : "swipe")), [])
  return mode
}

function ProjectCard({
  project,
  index,
  onOpen,
}: {
  project: ResolvedProject
  index: number
  onOpen: (slug: string) => void
}) {
  const [failed, setFailed] = useState(false)
  const hasImage = Boolean(project.cover) && !failed
  const categories = project.categories
    .slice(0, 2)
    .map((id) => categoryLabels[id])
    .join(" · ")

  return (
    <li
      className="pj-item"
      id={projectAnchor(project.slug)}
      data-pj-index={index}
      style={{ "--k": Math.min(index, 4) } as CSSProperties}
    >
      <button
        type="button"
        className="pj-card"
        aria-haspopup="dialog"
        data-cursor-label="Explorar"
        onClick={() => onOpen(project.slug)}
      >
        <span className="pj-card-media">
          {hasImage ? (
            <img
              src={project.cover}
              alt=""
              width={1600}
              height={1000}
              loading={index < 3 ? "eager" : "lazy"}
              decoding="async"
              onError={() => setFailed(true)}
            />
          ) : (
            <span className="pj-card-fallback" aria-hidden="true">
              <Code2 size={26} />
              <span>{project.index}</span>
            </span>
          )}
        </span>
        <span className="pj-card-body">
          <span className="pj-card-head">
            <span className="pj-card-title">{project.title}</span>
            <span className="pj-card-cat">{categories}</span>
          </span>
          <span className="pj-card-desc">{project.blurb}</span>
          <span className="pj-card-open">
            Mais informações
            <ArrowUpRight size={14} aria-hidden="true" />
            <span className="sr-only"> sobre {project.title}</span>
          </span>
        </span>
      </button>
    </li>
  )
}

/**
 * Seção "Projetos": a única apresentação dos projetos do portfólio.
 *
 *   1. tela preta (palco fixado, sem nada além do necessário);
 *   2. a faixa roxa/rosa emerge e cresce até ocupar a viewport inteira, com o
 *      título "Meus Projetos" como parte da transição;
 *   3. o título acopla no canto e os cards entram pela direita: o scroll
 *      vertical comum passa a andar na horizontal, do primeiro projeto até
 *      OdontoPrime;
 *   4. depois do último card o palco solta e a página segue normalmente.
 *
 * Clicar (ou Enter/Espaço) em um card abre o diálogo "Mais informações"
 * (ProjectDetailsDialog), o mesmo mecanismo de antes. Mover o palco é
 * trabalho do hook useProjectsStage; aqui só há estrutura e estado.
 */
export function ProjectsGallery() {
  const mode = useGalleryMode()
  const outerRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLUListElement>(null)
  const decoRef = useRef<HTMLDivElement>(null)
  const meterFillRef = useRef<HTMLElement>(null)
  const meterTextRef = useRef<HTMLSpanElement>(null)
  const [detailsSlug, setDetailsSlug] = useState<string | null>(null)
  const [origin, setOrigin] = useState<DOMRect | null>(null)
  const total = resolved.length

  useProjectsStage({
    enabled: mode === "pinned",
    paused: detailsSlug !== null,
    count: total,
    outerRef,
    stageRef,
    trackRef,
    decoRef,
    meterFillRef,
    meterTextRef,
    anchors,
  })

  // Um único estado de projeto selecionado. A origem da animação é a captura
  // do próprio card, medida no momento do clique.
  const openDetails = useCallback((slug: string) => {
    const media = document.querySelector(`#${projectAnchor(slug)} .pj-card-media`)
    setOrigin(media ? media.getBoundingClientRect() : null)
    setDetailsSlug(slug)
  }, [])
  const closeDetails = useCallback(() => setDetailsSlug(null), [])
  const detailsProject = resolved.find((project) => project.slug === detailsSlug)

  // Modo em faixa: uma entrada curta (preto → faixa) quando a seção chega à
  // tela. Sem observer ou em movimento reduzido tudo já aparece composto.
  useEffect(() => {
    const outer = outerRef.current
    if (mode !== "swipe" || !outer || !("IntersectionObserver" in window)) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    outer.dataset.reveal = "pending"
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        outer.dataset.reveal = "done"
        observer.disconnect()
      },
      { threshold: 0.3 },
    )
    observer.observe(outer)
    return () => {
      observer.disconnect()
      delete outer.dataset.reveal
    }
  }, [mode])

  return (
    <section
      id="projetos"
      ref={outerRef}
      className="pj projects-section surface-dark"
      data-mode={mode}
      aria-labelledby="projetos-titulo"
    >
      <div className="pj-stage" data-trail ref={stageRef}>
        <div className="pj-band surface-violet" aria-hidden="true" />
        <div className="pj-deco" aria-hidden="true">
          <div className="pj-deco-drift" ref={decoRef}>
            <span className="pj-ring pj-ring-a" />
            <span className="pj-ring pj-ring-b" />
            <span className="pj-orb pj-orb-a" />
            <span className="pj-orb pj-orb-b" />
          </div>
        </div>

        <header className="pj-head">
          <p className="section-label pj-aux">
            <span />
            02 / Projetos
          </p>
          <h2 id="projetos-titulo" className="pj-title display-giant" aria-label={TITLE}>
            {TITLE.split("").map((char, i) => (
              <span
                key={i}
                className="pj-char"
                aria-hidden="true"
                style={{ "--ci": i } as CSSProperties}
              >
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
          </h2>
          <p className="pj-sub pj-aux">
            Soluções, não apenas telas — selecionadas pela profundidade técnica, pelo problema
            resolvido e pelas decisões de engenharia.
          </p>
        </header>

        <div className="pj-viewport">
          <ul className="pj-track" ref={trackRef} role="list" aria-label="Projetos">
            {resolved.map((project, index) => (
              <ProjectCard key={project.slug} project={project} index={index} onOpen={openDetails} />
            ))}
          </ul>
        </div>

        <div className="pj-meter" aria-hidden="true">
          <span className="pj-meter-track">
            <i ref={meterFillRef} />
          </span>
          <span ref={meterTextRef}>
            {pad(1)} / {pad(total)}
          </span>
        </div>
      </div>

      {detailsProject && (
        <ProjectDetailsDialog
          project={detailsProject}
          cover={detailsProject.cover}
          origin={origin}
          onClose={closeDetails}
        />
      )}
    </section>
  )
}
