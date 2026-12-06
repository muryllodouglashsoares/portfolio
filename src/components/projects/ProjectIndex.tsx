import type { CSSProperties, KeyboardEvent } from "react"
import { categoryLabels } from "./projectsData"
import { pad, type ResolvedProject } from "./ProjectPresentation"

/**
 * Índice do catálogo: numeração, nome e categoria de cada projeto, o item
 * selecionado marcado por um traço vermelho e a posição na rolagem (a barra
 * de progresso, preenchida por `--pg-pos`, gravada pelo useScrollGallery no
 * palco). É navegação de verdade: botões acessíveis por teclado e leitor de
 * tela, setas movem a seleção, e o clique leva a rolagem ao projeto.
 */
export function ProjectIndex({
  projects,
  active,
  onSelect,
}: {
  projects: ResolvedProject[]
  active: number
  onSelect: (index: number) => void
}) {
  const total = projects.length

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    let next = active
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = active + 1
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = active - 1
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = total - 1
    else return
    event.preventDefault()
    next = Math.min(Math.max(next, 0), total - 1)
    onSelect(next)
    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("button")
    buttons[next]?.focus({ preventScroll: true })
  }

  return (
    <nav
      className="pg-index"
      aria-label="Projetos"
      onKeyDown={onKeyDown}
      style={{ "--active": active, "--m": total - 1 } as CSSProperties}
    >
      <ol className="pg-index-list">
        {projects.map((project, i) => (
          <li key={project.slug}>
            <button
              type="button"
              aria-current={active === i ? "true" : undefined}
              onClick={() => onSelect(i)}
            >
              <span className="pg-index-num">{project.index}</span>
              <span className="pg-index-name">{project.title}</span>
              <span className="pg-index-kind">{categoryLabels[project.categories[0]]}</span>
              <span className="sr-only">Ir para o projeto {project.title}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="pg-rail" aria-hidden="true">
        <i />
        {projects.map((project, i) => (
          <b
            key={project.slug}
            style={{ "--k": i } as CSSProperties}
            data-reached={active >= i}
          />
        ))}
      </div>
      <span className="pg-count" aria-hidden="true">
        {pad(active + 1)} / {pad(total)}
      </span>
      {/* Posição para leitores de tela, anunciada só quando muda. */}
      <p className="sr-only" role="status">
        Projeto {active + 1} de {total}: {projects[active]?.title}
      </p>
    </nav>
  )
}
