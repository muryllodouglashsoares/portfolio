import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { AnimatePresence } from "motion/react"
import type { LightboxImage } from "../ProjectLightbox"
import { useScrollGallery } from "../../hooks/useScrollGallery"
import { REDUCED_QUERY } from "../../motion/prefs"
import { useTilt } from "../../motion/useTilt"
import { ComplementaryProjects } from "./ComplementaryProjects"
import { ProjectDetailsDialog } from "./ProjectDetailsDialog"
import { ProjectIndex } from "./ProjectIndex"
import {
  AnimatedProvider,
  ProjectPanel,
  type Direction,
  type ResolvedProject,
} from "./ProjectPresentation"
import { featuredProjects, projectAnchor } from "./projectsData"
import { shotsFor } from "./projectShots"

const resolved: ResolvedProject[] = featuredProjects.map((project) => {
  const images = shotsFor(project.slug, project.image)
  return { ...project, images, cover: images[0] }
})
const anchors = resolved.map((p) => projectAnchor(p.slug))

/**
 * Catálogo fixado só quando há espaço e o visitante aceita movimento. Caso
 * contrário (celular, janela muito baixa, prefers-reduced-motion) os projetos
 * ficam em sequência vertical, sem sticky, sem rolagem horizontal e sem capturar
 * a rolagem: todos continuam acessíveis, um abaixo do outro.
 */
const SCROLL_MODE_QUERY =
  "(min-width: 768px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)"

function useGalleryMode() {
  const [mode, setMode] = useState<"scroll" | "stacked">(() =>
    window.matchMedia(SCROLL_MODE_QUERY).matches ? "scroll" : "stacked",
  )
  useEffect(() => {
    const query = window.matchMedia(SCROLL_MODE_QUERY)
    const onChange = () => setMode(query.matches ? "scroll" : "stacked")
    onChange()
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
  }, [])
  return mode
}

/**
 * Vitrine interativa dos projetos principais.
 *
 *   catálogo (≥ 768px, movimento permitido)  índice + apresentação do projeto
 *       selecionado. A seleção é guiada pela rolagem (palco fixado, ver
 *       useScrollGallery) e também pelo índice, que leva a rolagem ao projeto.
 *   sequência (celular, janela baixa, movimento reduzido)  um projeto abaixo do
 *       outro, com a revelação da captura por máscara ao entrar na tela.
 *
 * É a mesma galeria de antes, evoluída: o mesmo hook de rolagem, os mesmos
 * dados, o mesmo diálogo de detalhes e o mesmo modo para celular.
 */
export function ProjectsGallery({
  onOpenShots,
}: {
  onOpenShots: (title: string, images: LightboxImage[], index: number) => void
}) {
  const mode = useGalleryMode()
  const outerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const pgRef = useRef<HTMLDivElement>(null)
  const [detailsSlug, setDetailsSlug] = useState<string | null>(null)
  const [origin, setOrigin] = useState<DOMRect | null>(null)
  const total = resolved.length
  useTilt(pgRef)
  const slugAnchors = useMemo(() => anchors, [])

  const { active, goTo } = useScrollGallery({
    enabled: mode === "scroll",
    count: total,
    outerRef,
    stageRef,
    slugAnchors,
  })

  // Sentido da troca (para espelhar a coreografia ao voltar). Derivado durante
  // a renderização: o estado só muda quando o projeto ativo muda.
  const [view, setView] = useState<{ index: number; dir: Direction }>({
    index: active,
    dir: 1,
  })
  if (view.index !== active) {
    setView({ index: active, dir: active > view.index ? 1 : -1 })
  }

  const closeDetails = useCallback(() => setDetailsSlug(null), [])
  const detailsProject = resolved.find((p) => p.slug === detailsSlug)

  // Um único estado de projeto selecionado. A origem da animação é a captura
  // do próprio card, medida no momento do clique.
  const openDetails = (slug: string) => {
    const frame = document.querySelector(`#${projectAnchor(slug)} .pg-frame`)
    setOrigin(frame ? frame.getBoundingClientRect() : null)
    setDetailsSlug(slug)
  }

  // Revelação por máscara no modo em sequência (celular; movimento reduzido não
  // entra): uma vez por entrada na tela. Sem JS, sem IntersectionObserver ou em
  // movimento reduzido, a captura já aparece inteira.
  useEffect(() => {
    if (mode !== "stacked" || !("IntersectionObserver" in window)) return
    if (window.matchMedia(REDUCED_QUERY).matches) return
    const masks = Array.from(
      pgRef.current?.querySelectorAll<HTMLElement>(".pg-shot-mask") ?? [],
    )
    masks.forEach((mask) => (mask.dataset.reveal = "pending"))
    // Observa o contêiner (a própria máscara está recortada e não "intersecta").
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const mask = entry.target.querySelector<HTMLElement>(".pg-shot-mask")
          if (mask) mask.dataset.reveal = "done"
          observer.unobserve(entry.target)
        }),
      { threshold: 0.15 },
    )
    masks.forEach((mask) => {
      const shot = mask.closest(".pg-shot")
      if (shot) observer.observe(shot)
    })
    return () => {
      observer.disconnect()
      masks.forEach((mask) => delete mask.dataset.reveal)
    }
  }, [mode])

  const panelProps = {
    total,
    onOpenShots,
  }

  return (
    <>
      <div
        className="pg"
        ref={pgRef}
        data-mode={mode}
        style={{ "--n": total, "--m": total - 1 } as CSSProperties}
      >
        <div className="pg-outer" ref={outerRef}>
          {mode === "scroll" ? (
            <div
              className="pg-stage"
              data-trail
              ref={stageRef}
              role="region"
              aria-label="Catálogo de projetos"
            >
              <div className="pg-catalog">
                <ProjectIndex projects={resolved} active={active} onSelect={goTo} />
                <div className="pg-present">
                  <AnimatedProvider value={true}>
                    <AnimatePresence initial={false} custom={view.dir}>
                      <ProjectPanel
                        key={resolved[active].slug}
                        project={resolved[active]}
                        position={active}
                        onOpenDetails={() => openDetails(resolved[active].slug)}
                        {...panelProps}
                      />
                    </AnimatePresence>
                  </AnimatedProvider>
                </div>
              </div>
            </div>
          ) : (
            <div className="pg-stage" data-trail ref={stageRef} role="region" aria-label="Projetos">
              <div className="pg-track">
                {resolved.map((project, position) => (
                  <ProjectPanel
                    key={project.slug}
                    project={project}
                    position={position}
                    onOpenDetails={() => openDetails(project.slug)}
                    {...panelProps}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <ComplementaryProjects />

      {detailsProject && (
        <ProjectDetailsDialog
          project={detailsProject}
          cover={detailsProject.cover}
          origin={origin}
          onClose={closeDetails}
        />
      )}
    </>
  )
}
