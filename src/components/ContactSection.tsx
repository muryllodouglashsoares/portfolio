import { useId, useRef } from "react"
import { ArrowUp, ArrowUpRight, BriefcaseBusiness, GitBranch, Mail } from "lucide-react"
import { m, useInView, type Variants } from "motion/react"
import { scrollToY } from "../motion/smoothScroll"
import { BrandMark } from "./brand/BrandMark"
import { ContactButton } from "./ContactButton"
import { ContactDotMatrix } from "./ContactDotMatrix"
import { CopyEmailButton } from "./CopyEmailButton"
import { ExternalLink } from "./ExternalLink"
import { GithubMark } from "./GithubMark"

const EASE_OUT = [0.22, 1, 0.36, 1] as const

const stage: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
}
const lineRise: Variants = {
  hidden: { y: "108%" },
  shown: { y: "0%", transition: { duration: 0.9, ease: EASE_OUT } },
}
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT } },
}

/**
 * Encerramento — Seções 14 ("Interested...") e 15 ("Connect With Me") do
 * MOTION_SPEC.md com o conteúdo, botões e links reais do Muryllo.
 */
export function ContactSection({
  email,
  github,
  linkedin,
}: {
  email: string
  github: string
  linkedin: string
}) {
  const ringId = useId()
  const sectionRef = useRef<HTMLElement>(null)
  const revealed = useInView(sectionRef, { once: true, amount: 0.25 })
  const year = new Date().getFullYear()

  return (
    <section id="contato" className="closing" ref={sectionRef} aria-labelledby="closing-title">
      {/* Seção 14: CTA gigante sobre fundo branco com anel de texto circular girando atrás */}
      <div className="cta-band surface-light">
        <div className="cta-ring-wrap" aria-hidden="true">
          <svg viewBox="0 0 360 360" focusable="false">
            <defs>
              <path
                id={ringId}
                d="M 180, 180 m -142, 0 a 142,142 0 1,1 284,0 a 142,142 0 1,1 -284,0"
              />
              <linearGradient id={`${ringId}-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e53935" />
                <stop offset="55%" stopColor="#b81d6d" />
                <stop offset="100%" stopColor="#6c1ae1" />
              </linearGradient>
            </defs>
            <g className="cta-ring-spin">
              <text className="cta-ring-text" fill={`url(#${ringId}-grad)`}>
                <textPath href={`#${ringId}`} textLength="876" lengthAdjust="spacing">
                  VAMOS CONSTRUIR ALGO JUNTOS? · VAMOS CONSTRUIR ALGO JUNTOS? ·
                </textPath>
              </text>
            </g>
          </svg>
        </div>

        <div className="container cta-band-inner">
          <m.div
            variants={stage}
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.35 }}
          >
            <h2 id="closing-title" className="cta-giant-title display-giant">
              <span className="closing-line">
                <m.span variants={lineRise}>VAMOS CONSTRUIR</m.span>
              </span>
              <span className="closing-line">
                <m.span variants={lineRise}>ALGO JUNTOS?</m.span>
              </span>
            </h2>
          </m.div>
        </div>

        {/* Semicírculo preto subindo para a cena final */}
        <span className="cta-semicircle" aria-hidden="true" />
      </div>

      {/* Seção 15: "Fale comigo" sobre preto com esfera gradiente, linhas topográficas e links reais */}
      <div className="connect-stage surface-dark">
        <div className="closing-field" aria-hidden="true">
          <ContactDotMatrix revealed={revealed} />
        </div>

        <svg
          className="connect-topo-bg"
          viewBox="0 0 1440 720"
          aria-hidden="true"
          focusable="false"
        >
          <path
            className="connect-topo-red"
            d="M460 -20 C 660 120, 560 320, 860 280 C 1120 240, 1260 60, 1480 180"
          />
          <path
            className="connect-topo-red"
            d="M420 120 C 680 260, 620 440, 940 390 C 1180 350, 1280 200, 1480 310"
          />
          <ellipse className="connect-ellipse" cx="1020" cy="690" rx="340" ry="78" />
          <ellipse className="connect-ellipse" cx="1050" cy="705" rx="280" ry="64" />
        </svg>

        <div className="container connect-grid">
          <div className="connect-sphere-col">
            <div className="connect-sphere-wrap">
              <span className="connect-orb connect-orb-sm" aria-hidden="true" />
              <span className="connect-orb connect-orb-md" aria-hidden="true" />
              <span className="connect-orb connect-orb-lg" aria-hidden="true" />
              <div className="connect-sphere">
                <span className="section-label connect-label">
                  <span />
                  05 / Contato
                </span>
                <h3 className="connect-heading display-giant">
                  Fale
                  <br />
                  comigo
                </h3>
              </div>
            </div>
          </div>

          <m.div
            className="connect-links-col"
            variants={stage}
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.25 }}
          >
            <m.p className="connect-ask" variants={fadeUp}>
              Busco minha primeira oportunidade na área de TI — estágio ou posição inicial. Se o
              meu trabalho combina com o que você procura, vamos conversar.
            </m.p>

            <m.div className="closing-cta" variants={fadeUp}>
              <ContactButton email={email} />
              <span className="closing-status">
                <i aria-hidden="true" />
                Aberto a estágio e posição inicial
              </span>
            </m.div>

            <div className="closing-links">
              <m.div className="closing-email" variants={fadeUp}>
                <a href={`mailto:${email}`}>
                  <span className="closing-link-label">
                    <Mail aria-hidden="true" />
                    Contato direto
                  </span>
                  <strong>{email}</strong>
                </a>
                <CopyEmailButton email={email} />
              </m.div>

              <m.div className="closing-social" variants={fadeUp}>
                <ExternalLink href={github} cursorLabel="Visitar">
                  <span>
                    <GitBranch aria-hidden="true" />
                    GitHub
                  </span>
                  <ArrowUpRight aria-hidden="true" />
                </ExternalLink>
                <ExternalLink href={linkedin} cursorLabel="Visitar">
                  <span>
                    <BriefcaseBusiness aria-hidden="true" />
                    LinkedIn
                  </span>
                  <ArrowUpRight aria-hidden="true" />
                </ExternalLink>
              </m.div>
            </div>
          </m.div>
        </div>

        <footer className="closing-footer" role="contentinfo">
          <div className="container closing-footer-inner">
            <a href="#inicio" className="brand" aria-label="Muryllo Douglas, voltar ao início">
              <BrandMark size={24} />
            </a>
            <p>Projetado e desenvolvido com atenção aos detalhes.</p>
            <nav className="closing-footer-links" aria-label="Redes">
              <ExternalLink href={github} className="icon-link" cursorLabel="Visitar">
                <GithubMark size={18} />
                <span className="sr-only">GitHub</span>
              </ExternalLink>
              <ExternalLink href={linkedin} className="icon-link" cursorLabel="Visitar">
                <BriefcaseBusiness size={18} aria-hidden="true" />
                <span className="sr-only">LinkedIn</span>
              </ExternalLink>
            </nav>
            <span className="closing-copy">© {year} Muryllo Douglas</span>
            <button type="button" className="closing-top" onClick={() => scrollToY(0)}>
              Voltar ao topo
              <ArrowUp aria-hidden="true" />
            </button>
          </div>
        </footer>
      </div>
    </section>
  )
}
