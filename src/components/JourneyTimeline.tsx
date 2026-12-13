import { ArrowUpRight } from "lucide-react"
import type { ReactNode } from "react"
import { useReveal } from "../hooks/use-reveal"
import { galleryProjects, projectAnchor } from "./projects/projectsData"

type Release = {
  version: string
  title: string
  text?: string
  bullets?: readonly string[]
  tags: readonly string[]
  /** Slugs de projectsData.ts */
  projects?: readonly string[]
  /** Só é exibido quando deixar de ser um marcador "[...]". */
  period?: string
  state?: "current" | "unreleased"
}

const PENDING = "[INSERIR PERÍODO REAL]"

const releases: readonly Release[] = [
  {
    version: "v0.1",
    title: "Fundamentos",
    text: "Primeiros passos em lógica de programação, HTML, CSS e JavaScript. A curiosidade vira código.",
    tags: ["Lógica de programação", "HTML", "CSS", "JavaScript"],
    period: PENDING,
  },
  {
    version: "v0.2",
    title: "Exploração",
    text: "Experimentação com diferentes tecnologias, frameworks e ferramentas de desenvolvimento.",
    tags: ["Python", "React", "TypeScript", "Ferramentas de desenvolvimento"],
    period: PENDING,
  },
  {
    version: "v0.3",
    title: "Construção",
    text: "Primeiros projetos próprios ganham forma e começam a resolver problemas reais.",
    projects: ["ifconnect", "tekidu"],
    tags: ["Desenvolvimento web", "Firebase", "Autenticação", "Persistência de dados"],
    period: PENDING,
  },
  {
    version: "v0.4",
    title: "Publicação",
    text: "Projetos entram no ar, com aplicações funcionais, demonstrações públicas e infraestrutura de deploy.",
    tags: ["Cloudflare", "Deploy", "Integração de serviços", "Publicação de aplicações"],
    period: PENDING,
  },
  {
    version: "v0.5",
    title: "Evolução",
    bullets: [
      "Backend próprio com PostgreSQL.",
      "Testes E2E e pipeline de CI/CD.",
      "Aplicações desktop com núcleo em Rust.",
      "Autenticação e regras de segurança.",
    ],
    projects: ["lexcontract", "evidence-finder", "gitflow-desktop", "laiser"],
    tags: ["PostgreSQL", "Rust", "CI/CD", "Testes automatizados", "Backend", "Arquitetura de software"],
    period: PENDING,
    state: "current",
  },
  {
    version: "unreleased",
    title: "Próximo passo",
    text: "O que estou estudando agora para construir sistemas mais completos.",
    bullets: [
      "Estruturas de dados e algoritmos.",
      "Arquitetura de software.",
      "Automação e robótica autônoma.",
    ],
    tags: [],
    state: "unreleased",
  },
]

const published = releases.filter((r) => r.state !== "unreleased").length
const current = releases.find((r) => r.state === "current")!

/** Mesmo hook do Reveal.tsx; o componente em si depende de `clsx`, ausente do projeto. */
function ReleaseItem({ delay, children }: { delay: number; children: ReactNode }) {
  const { ref, visible } = useReveal<HTMLLIElement>()
  return (
    <li
      ref={ref}
      className={visible ? "release reveal reveal-in" : "release reveal"}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </li>
  )
}

function ReleaseProjects({ slugs }: { slugs: readonly string[] }) {
  return (
    <ul className="release-projects" aria-label="Projetos relacionados">
      {slugs.map((slug) => {
        const project = galleryProjects.find((p) => p.slug === slug)
        if (!project) return null
        return (
          <li key={slug}>
            <a href={`#${projectAnchor(slug)}`}>
              {project.title}
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
            {project.status === "Em desenvolvimento" && <small>em desenvolvimento</small>}
          </li>
        )
      })}
    </ul>
  )
}

/**
 * Trajetória em formato changelog.
 *
 * Ganchos usados por outros componentes: `.section-label` e
 * `.timeline-marker > span` (Thread, orbs) e `.timeline`, onde o
 * usePageExperience escreve `--timeline-progress` (preenchimento da linha).
 */
export function JourneyTimeline() {
  return (
    <div className="changelog">
      <header className="changelog-aside">
        <div className="section-label">// trajetória</div>
        <h2>Minha evolução</h2>
        <p>
          Cada fase é uma versão. Continuo publicando novas releases enquanto caminho para a v1.0.
        </p>

        <div className="release-status">
          <span className="release-status-label">RELEASE ATUAL</span>
          <strong>{current.version}</strong>
          <div
            className="release-bar"
            role="progressbar"
            aria-label="Progresso até a v1.0"
            aria-valuemin={0}
            aria-valuemax={releases.length}
            aria-valuenow={published}
            aria-valuetext={`${published} de ${releases.length} versões publicadas`}
          >
            <i style={{ width: `${(published / releases.length) * 100}%` }} />
          </div>
          <span>
            {published} de {releases.length} versões publicadas
          </span>
          <span>Meta da v1.0: primeiro estágio em TI</span>
        </div>
      </header>

      <div className="timeline">
        <span className="release-line" aria-hidden="true">
          <i />
        </span>
        <ol aria-label="Versões da minha trajetória">
          {releases.map((r, i) => (
            <ReleaseItem key={r.version} delay={(i % 3) * 80}>
              <span className="timeline-marker" data-state={r.state} aria-hidden="true">
                <span />
              </span>
              <article className="release-card" data-state={r.state}>
                <div className="release-meta">
                  <span className="release-tag">{r.version}</span>
                  {r.state === "current" && <span className="release-live">publicada</span>}
                  {r.state === "unreleased" && <span>em andamento</span>}
                  {r.period && !r.period.startsWith("[") && <span>{r.period}</span>}
                </div>
                <h3>{r.title}</h3>
                {r.text && <p>{r.text}</p>}
                {r.bullets && (
                  <ul className="release-bullets">
                    {r.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
                {r.projects && <ReleaseProjects slugs={r.projects} />}
                {r.tags.length > 0 && (
                  <ul className="release-chips" aria-label="Tecnologias e conceitos">
                    {r.tags.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}
              </article>
            </ReleaseItem>
          ))}
        </ol>
      </div>
    </div>
  )
}
