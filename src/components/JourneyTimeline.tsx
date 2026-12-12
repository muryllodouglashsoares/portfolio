import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react"
import fundamentosArt from "../assets/timeline/01-fundamentos.webp"
import exploracaoArt from "../assets/timeline/02-exploracao.webp"
import proximoPassoArt from "../assets/timeline/06-proximo-passo.webp"
import {
  complementaryProjects,
  featuredProjects,
  projectAnchor,
  type FeaturedProject,
} from "./projects/projectsData"
import { shotsFor } from "./projects/projectShots"

type Stage = {
  phase: string
  title: string
  text: string
  /** Temas da etapa, extraídos do próprio texto (nada inventado). */
  focus: readonly string[]
  /** Slugs dos projetos principais relacionados (viram links discretos). */
  related?: readonly string[]
  /** Ilustração própria, para etapas sem captura de projeto. */
  art?: { src: string; alt: string }
}

/**
 * Conteúdo original da Trajetória (fase, título e texto vindos do antigo
 * Timeline.tsx, sem alteração). `focus` só reorganiza, em itens curtos, o que
 * cada texto já afirma.
 */
const stages: readonly Stage[] = [
  {
    phase: "Fundamentos",
    title: "A curiosidade vira código",
    text: "Primeiros passos em lógica de programação, HTML, CSS e JavaScript.",
    focus: ["Lógica de programação", "HTML", "CSS", "JavaScript"],
    art: {
      src: fundamentosArt,
      alt: "Ilustração de um caderno com fluxograma e esboço de código ao lado de um notebook",
    },
  },
  {
    phase: "Exploração",
    title: "Do navegador para sistemas completos",
    text: "Experimentos com Python, React, frameworks e ferramentas de desenvolvimento.",
    focus: ["Python", "React", "Frameworks", "Ferramentas de desenvolvimento"],
    art: {
      src: exploracaoArt,
      alt: "Ilustração de um notebook com código e os ícones de TypeScript, React e GitHub",
    },
  },
  {
    phase: "Construção",
    title: "Problemas reais, projetos próprios",
    text: "IFConnect e Tekidu marcam a transição para produtos com autenticação e persistência.",
    focus: ["Projetos próprios", "Autenticação", "Persistência"],
    related: ["tekidu"],
  },
  {
    phase: "Engenharia",
    title: "Mais profundidade técnica",
    text: "LexContract, LaiSER, Evidence Finder e GitFlow ampliam o trabalho para APIs, bancos relacionais, tempo real, Rust, testes e CI/CD.",
    focus: ["APIs", "Bancos relacionais", "Tempo real", "Rust", "Testes", "CI/CD"],
    related: ["lexcontract", "laiser", "evidence-finder", "gitflow-desktop"],
  },
  {
    phase: "Integração",
    title: "Concorrência e automação",
    text: "Bus Booking trata reservas simultâneas no Firestore; Remote-Phone liga o celular ao Windows por um agente em Python.",
    focus: ["Concorrência", "Automação", "Firestore", "Python"],
    related: ["bus-booking", "remote-phone"],
  },
  {
    phase: "Agora",
    title: "Novas aplicações",
    text: "Os projetos anteriores estão concluídos, exceto o LaiSER, que segue em desenvolvimento. O foco agora é criar novas aplicações.",
    focus: ["Desenvolvimento contínuo", "Evolução técnica", "Novas aplicações"],
    art: {
      src: proximoPassoArt,
      alt: "Ilustração de um foguete decolando entre um gráfico de barras e um selo de verificação",
    },
  },
]

const pad = (n: number) => String(n).padStart(2, "0")

const projectsOf = (stage: Stage): FeaturedProject[] =>
  (stage.related ?? [])
    .map((slug) => featuredProjects.find((p) => p.slug === slug))
    .filter((p): p is FeaturedProject => Boolean(p))

/**
 * Coluna visual. Sempre há uma composição tipográfica (numeral + grade fina +
 * luz vermelha sutil). Se um projeto relacionado já tem captura no portfólio
 * (local ou remota), ela entra por cima, escurecida; se a imagem falhar, a
 * composição tipográfica continua valendo. Nada de imagens genéricas.
 */
function StageVisual({ index, projects }: { index: number; projects: FeaturedProject[] }) {
  const [failed, setFailed] = useState<readonly string[]>([])
  const [loaded, setLoaded] = useState<string | null>(null)
  const shot = projects
    .flatMap((p) => {
      const [src] = shotsFor(p.slug, p.image)
      return src ? [{ src, title: p.title }] : []
    })
    .find((s) => !failed.includes(s.src))
  const art = stages[index].art
  const src = art && !failed.includes(art.src) ? art.src : shot?.src
  const showing = Boolean(src && loaded === src)
  const isArt = Boolean(art && src === art.src)

  return (
    <div className="trail-visual" data-shot={showing} data-art={isArt}>
      <span className="trail-visual-pos" aria-hidden="true">
        {pad(index + 1)} / {pad(stages.length)}
      </span>
      <span className="trail-visual-num" aria-hidden="true">
        {pad(index + 1)}
      </span>
      {src && (
        <img
          src={src}
          alt={isArt ? art!.alt : `Captura de tela do projeto ${shot!.title}`}
          loading="lazy"
          decoding="async"
          data-loaded={showing}
          onLoad={() => setLoaded(src)}
          onError={() => setFailed((list) => [...list, src])}
        />
      )}
      {shot && !isArt && (
        <>
          <span className="trail-visual-shade" aria-hidden="true" />
          <span className="trail-visual-cap" data-visible={showing}>
            {shot.title}
          </span>
        </>
      )}
    </div>
  )
}

/**
 * Trajetória: linha do tempo horizontal interativa.
 *
 * - Seis marcadores numa só linha; uma etapa aberta por vez; sem avanço
 *   automático (quem navega é o visitante).
 * - Padrão WAI-ARIA de abas: `tablist` + `tab` (aria-selected) + `tabpanel`;
 *   setas ←/→ (com volta), Home e End; apenas a aba atual entra na ordem de Tab.
 * - A linha vermelha vai até a etapa selecionada via `--sel` (0–5): só
 *   `transform`; o conteúdo troca com um fade curto (só depois da primeira
 *   interação, para não animar no carregamento).
 * - Mobile: a faixa de marcadores rola na horizontal dentro do próprio
 *   contêiner e centraliza a etapa escolhida; a página não ganha rolagem lateral.
 *
 * Ganchos preservados para não alterar outros componentes: `.timeline` (orbs
 * ambientes e progresso de rolagem) e `.timeline-marker > span` (linha
 * condutora e cursor); cada marcador continua sendo um único `span` dentro de
 * `.timeline-marker`.
 */
export function JourneyTimeline() {
  const uid = useId()
  const [index, setIndex] = useState(0)
  const [swapped, setSwapped] = useState(false)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const stage = stages[index]
  const projects = projectsOf(stage)
  const last = stages.length - 1

  const select = (next: number, moveFocus = false) => {
    setSwapped(true)
    setIndex(next)
    if (moveFocus) tabRefs.current[next]?.focus()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: number
    switch (event.key) {
      case "ArrowRight":
        next = index === last ? 0 : index + 1
        break
      case "ArrowLeft":
        next = index === 0 ? last : index - 1
        break
      case "Home":
        next = 0
        break
      case "End":
        next = last
        break
      default:
        return
    }
    event.preventDefault()
    select(next, true)
  }

  // Quando a faixa rola (telas estreitas), mantém a etapa escolhida no centro.
  useEffect(() => {
    const scroller = scrollerRef.current
    const tab = tabRefs.current[index]
    if (!scroller || !tab || scroller.scrollWidth <= scroller.clientWidth + 1) return
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.effects === "reduced"
    scroller.scrollTo({
      left: tab.offsetLeft + tab.offsetWidth / 2 - scroller.clientWidth / 2,
      behavior: reduced ? "auto" : "smooth",
    })
  }, [index])

  const panelId = `${uid}-panel`

  return (
    <div className="trail reveal-item">
      <div className="trail-scroller timeline" ref={scrollerRef}>
        <div
          className="trail-rail"
          role="tablist"
          aria-label="Etapas da trajetória"
          aria-orientation="horizontal"
          style={{ "--sel": index } as CSSProperties}
          onKeyDown={onKeyDown}
        >
          <span className="trail-line" aria-hidden="true">
            <i className="trail-line-fill" />
          </span>
          {stages.map((item, i) => (
            <button
              key={item.phase}
              ref={(el) => {
                tabRefs.current[i] = el
              }}
              type="button"
              role="tab"
              id={`${uid}-tab-${i}`}
              className="trail-tab"
              aria-selected={i === index}
              aria-controls={panelId}
              tabIndex={i === index ? 0 : -1}
              onClick={() => select(i)}
            >
              <span className="timeline-marker">
                <span className="trail-dot">{pad(i + 1)}</span>
              </span>
              <span className="trail-name">{item.phase}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        className="trail-panel"
        role="tabpanel"
        id={panelId}
        aria-labelledby={`${uid}-tab-${index}`}
        data-swap={swapped}
        key={index}
      >
        <StageVisual index={index} projects={projects} />
        <div className="trail-info">
          <p className="trail-eyebrow">{pad(index + 1)} / Etapa</p>
          <h3 className="trail-title">{stage.title}</h3>
          <p className="trail-text">{stage.text}</p>
          <span className="trail-rule" aria-hidden="true" />
          <p className="trail-eyebrow trail-eyebrow-dim" id={`${uid}-focus`}>
            Foco da etapa
          </p>
          <ul className="trail-focus" aria-labelledby={`${uid}-focus`}>
            {stage.focus.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {projects.length > 0 && (
            <p className="trail-links">
              <span>Ver no portfólio</span>
              {projects.map((project) => (
                <a key={project.slug} href={`#${projectAnchor(project.slug)}`}>
                  {project.title}
                </a>
              ))}
            </p>
          )}
        </div>
      </div>

      {/* Informações que ficavam na ponte com a esfera, preservadas e discretas. */}
      <dl className="trail-facts">
        <div>
          <dt>Formação</dt>
          <dd>Ensino Médio Integrado ao Técnico em Informática · IFPB Itaporanga</dd>
        </div>
        <div>
          <dt>Conquistas</dt>
          <dd>
            Mini Olimpíada de Robótica &amp;{" "}
            {featuredProjects.length + complementaryProjects.length} projetos reais
            publicados
          </dd>
        </div>
      </dl>
    </div>
  )
}
