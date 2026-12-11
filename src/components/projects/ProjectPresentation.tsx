import {
  createContext,
  useContext,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react"
import { ArrowUpRight, Code2, GitBranch, Info } from "lucide-react"
import { m, useIsPresent, usePresenceData, type Variants } from "motion/react"
import { ExternalLink } from "../ExternalLink"
import type { LightboxImage } from "../ProjectLightbox"
import { BrowserChrome } from "./BrowserChrome"
import { projectAnchor, type FeaturedProject } from "./projectsData"

export type ResolvedProject = FeaturedProject & { images: string[]; cover?: string }

export const pad = (n: number) => String(n).padStart(2, "0")

/** Direção da troca: 1 avança (próximo projeto), -1 volta. */
export type Direction = 1 | -1

/**
 * `true` dentro do catálogo fixado (as peças entram e saem com Motion);
 * `false` no modo em sequência vertical, onde nada é orquestrado por JavaScript
 * e a captura usa a revelação por máscara já existente (CSS + IntersectionObserver).
 */
const AnimatedContext = createContext(false)
export const AnimatedProvider = AnimatedContext.Provider

/* ── Coreografia da troca ────────────────────────────────────────────────────
   O projeto que sai e o que entra ocupam a mesma célula da grade (sem salto de
   layout). Ordem: a nova captura é revelada por máscara POR CIMA da antiga
   (que só se apaga depois de coberta, então nunca há quadro vazio); o título
   sobe por uma janela; as informações entram em sequência, depois que o texto
   anterior já saiu. O sentido (`d`) espelha tudo ao voltar. */
const EASE_OUT = [0.16, 1, 0.3, 1] as const
const EASE_IN = [0.7, 0, 0.84, 0] as const
const EASE_IO = [0.65, 0, 0.35, 1] as const

const shotVariants: Variants = {
  enter: (d: Direction) => ({ opacity: 0, x: d * 40 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.9, ease: EASE_OUT } },
  exit: (d: Direction) => ({
    opacity: 0,
    x: d * -28,
    transition: { duration: 0.35, delay: 0.5, ease: EASE_IN },
  }),
}

const maskVariants: Variants = {
  enter: (d: Direction) => ({
    clipPath: d > 0 ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)",
  }),
  center: { clipPath: "inset(0 0% 0 0%)", transition: { duration: 0.85, ease: EASE_IO } },
  exit: {},
}

const innerVariants: Variants = {
  enter: (d: Direction) => ({ scale: 1.1, x: `${d * -4}%` }),
  center: { scale: 1, x: "0%", transition: { duration: 1.1, ease: EASE_OUT } },
  exit: {},
}

const frameVariants: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.6, delay: 0.5, ease: EASE_OUT } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
}

const lineVariants: Variants = {
  enter: (d: Direction) => ({ y: d > 0 ? "108%" : "-108%" }),
  center: { y: "0%", transition: { duration: 0.8, delay: 0.16, ease: EASE_OUT } },
  exit: (d: Direction) => ({
    y: d > 0 ? "-108%" : "108%",
    transition: { duration: 0.4, ease: EASE_IN },
  }),
}

const itemVariants: Variants = {
  enter: ({ d }: { d: Direction; k: number }) => ({ opacity: 0, y: d * 16 }),
  center: ({ k }: { d: Direction; k: number }) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: 0.26 + k * 0.055, ease: EASE_OUT },
  }),
  exit: { opacity: 0, transition: { duration: 0.18 } },
}

/** Bloco de informação que entra em sequência (`k` = posição na ordem). */
function Item({ k, className, children }: { k: number; className?: string; children: ReactNode }) {
  const animated = useContext(AnimatedContext)
  const d = usePresenceData() ?? 1
  if (!animated) return <div className={className}>{children}</div>
  return (
    <m.div
      className={className}
      variants={itemVariants}
      custom={{ d, k }}
      initial="enter"
      animate="center"
      exit="exit"
    >
      {children}
    </m.div>
  )
}

/**
 * Imagem do projeto. Com deploy vira link para o site (mantendo o cursor
 * "Abrir" de OpenCursor); sem deploy, amplia a captura. O espaço é reservado
 * pelo aspect-ratio (modo em sequência) ou pela célula da grade (catálogo), então
 * a imagem não causa layout shift.
 */
function ProjectShot({
  project,
  index,
  onZoom,
}: {
  project: ResolvedProject
  index: number
  onZoom: () => void
}) {
  const animated = useContext(AnimatedContext)
  const d = usePresenceData() ?? 1
  const [state, setState] = useState<"loading" | "loaded" | "error">("loading")
  const hasImage = Boolean(project.cover) && state !== "error"

  const image = hasImage ? (
    <img
      src={project.cover}
      alt={`Captura real do projeto ${project.title}`}
      width={1600}
      height={1000}
      loading={animated || index < 2 ? "eager" : "lazy"}
      decoding="async"
      data-state={state}
      onLoad={() => setState("loaded")}
      onError={() => setState("error")}
    />
  ) : (
    <div className="image-placeholder">
      <Code2 />
      <span>
        {state === "error"
          ? "Não foi possível carregar a captura"
          : "Sem captura publicada"}
      </span>
      <small>O projeto já está disponível no repositório</small>
    </div>
  )

  const content = (
    <>
      <BrowserChrome title={project.title} label={project.chromeLabel} />
      <div className="pg-media">
        {animated && hasImage ? (
          <m.div className="pg-media-inner" variants={innerVariants} custom={d}>
            {image}
          </m.div>
        ) : (
          image
        )}
      </div>
      {hasImage && !project.demo && <span className="pg-hint">Clique para ampliar</span>}
    </>
  )

  /*
   * Cena do mockup: planos separados em profundidade.
   *   fundo   · moldura deslocada, atrás da captura
   *   meio    · a captura (única parte que recebe clique)
   *   frente  · numeração e marcas de canto, fora da área da captura
   * Só a captura é conteúdo; o resto é decorativo (aria-hidden). A inclinação
   * vem de useTilt (variáveis --rx/--ry); a máscara de entrada fica em
   * `.pg-shot-mask`, separada, para o recorte não cortar a inclinação.
   */
  const Mask = animated ? m.div : "div"
  const maskProps = animated ? { variants: maskVariants, custom: d } : {}
  const Deco = animated ? m.span : "span"
  const decoProps = animated ? { variants: frameVariants } : {}
  const Shot = animated ? m.div : "div"
  const shotProps = animated ? { variants: shotVariants, custom: d } : {}

  return (
    <Shot className="pg-shot" {...shotProps}>
      <div className="pg-scene">
        <span className="pg-shadow" aria-hidden="true" />
        <div className="pg-tilt">
          <Deco className="pg-plane" aria-hidden="true" {...decoProps} />
          <Mask className="pg-shot-mask" {...maskProps}>
            <span className="pg-vertical-badge" aria-hidden="true">
              {project.index} · {project.status}
            </span>
            {project.demo ? (
              <a
                className="pg-frame pg-frame-action"
                href={project.demo}
                target="_blank"
                rel="noreferrer"
                data-cursor="open"
                data-cursor-title={project.title}
                data-cursor-url={project.demo}
                aria-label={`Abrir o site de ${project.title} em nova aba`}
              >
                {content}
              </a>
            ) : (
              <button
                className="pg-frame pg-frame-action"
                type="button"
                disabled={!hasImage}
                aria-label={hasImage ? `Ampliar captura do projeto ${project.title}` : undefined}
                data-cursor-label={hasImage ? "Ampliar" : undefined}
                onClick={onZoom}
              >
                {content}
              </button>
            )}
          </Mask>
          <Deco className="pg-tag" aria-hidden="true" {...decoProps}>
            {project.index}
          </Deco>
          <Deco className="pg-corners" aria-hidden="true" {...decoProps}>
            <i />
            <i />
            <i />
            <i />
          </Deco>
        </div>
      </div>
    </Shot>
  )
}

/** Título em uma janela recortada: o texto sobe por dentro dela. */
function Title({ children }: { children: string }) {
  const animated = useContext(AnimatedContext)
  const d = usePresenceData() ?? 1
  return (
    <h3 className="pg-title">
      <span className="pg-line">
        {animated ? (
          <m.span className="pg-line-i" variants={lineVariants} custom={d}>
            {children}
          </m.span>
        ) : (
          children
        )}
      </span>
    </h3>
  )
}

/**
 * Um projeto: captura + informações. É a mesma peça nos dois modos; quem a
 * monta decide se ela é orquestrada (catálogo) ou comum (sequência vertical).
 */
export function ProjectPanel({
  project,
  position,
  total,
  onOpenShots,
  onOpenDetails,
}: {
  project: ResolvedProject
  position: number
  total: number
  onOpenShots: (title: string, images: LightboxImage[], index: number) => void
  onOpenDetails: () => void
}) {
  const animated = useContext(AnimatedContext)
  const present = useIsPresent()

  const openShots = () =>
    onOpenShots(
      project.title,
      project.images.map((src, i) => ({
        src,
        alt: `Captura ${i + 1} do projeto ${project.title}`,
      })),
      0,
    )

  const Panel = animated ? m.article : "article"
  const panelProps = animated ? { initial: "enter", animate: "center", exit: "exit" } : {}

  return (
    <Panel
      className="pg-panel"
      id={present ? projectAnchor(project.slug) : undefined}
      data-pg-index={position}
      data-accent={project.accent}
      data-theme={position % 2 === 1 ? "light" : "dark"}
      data-side={position % 2 === 1 ? "flip" : "normal"}
      style={{ "--i": position } as CSSProperties}
      aria-label={`Projeto ${position + 1} de ${total}: ${project.title}`}
      // O painel que está saindo não recebe foco nem é lido por leitores de tela.
      aria-hidden={present ? undefined : true}
      inert={!present}
      {...panelProps}
    >
      <ProjectShot project={project} index={position} onZoom={openShots} />
      <div className="pg-copy">
        <div className="pg-copy-main">
          <Item k={0}>
            <p className="pg-topline">
              <span>
                {project.index} / {pad(total)}
              </span>
              <span>{project.eyebrow}</span>
            </p>
          </Item>
          <Title>{project.title}</Title>
          <Item k={1}>
            <p className="pg-status">
              <span aria-hidden="true" />
              {project.status}
            </p>
          </Item>
        </div>
        <div className="pg-copy-side">
          <Item k={2}>
            <p className="pg-desc">{project.description}</p>
          </Item>
          <Item k={3}>
            <ul className="tech-list pg-tech" aria-label={`Tecnologias de ${project.title}`}>
              {project.tech.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Item>
          <Item k={4}>
            <div className="pg-actions">
              {project.demo && (
                <ExternalLink
                  href={project.demo}
                  className="button button-primary pg-btn"
                  cursorLabel="Visitar"
                >
                  Demonstração <ArrowUpRight size={16} />
                </ExternalLink>
              )}
              <button
                type="button"
                className="button button-secondary pg-btn"
                onClick={onOpenDetails}
                aria-haspopup="dialog"
                data-cursor-label="Explorar"
              >
                <Info size={16} aria-hidden="true" />
                Mais informações
                <span className="sr-only"> sobre {project.title}</span>
              </button>
              {project.repo && (
                <ExternalLink
                  href={project.repo}
                  className="button button-secondary pg-btn pg-btn-icon"
                  cursorLabel="Repositório"
                >
                  <GitBranch size={16} aria-hidden="true" />
                  <span className="pg-btn-label">GitHub</span>
                  <span className="sr-only"> de {project.title}</span>
                </ExternalLink>
              )}
              {project.demo && project.images.length > 1 && (
                <button type="button" className="link-button" onClick={openShots}>
                  Ver capturas ({project.images.length})
                </button>
              )}
            </div>
          </Item>
        </div>
      </div>
    </Panel>
  )
}
