import { useId } from "react"
import { ArrowUp, ArrowUpRight } from "lucide-react"
import { m, type Variants } from "motion/react"
import { scrollToY } from "../motion/smoothScroll"
import { BrandMark } from "./brand/BrandMark"
import { ContactButton } from "./ContactButton"
import { CopyEmailButton } from "./CopyEmailButton"
import { ExternalLink } from "./ExternalLink"

const EASE_OUT = [0.22, 1, 0.36, 1] as const

const stage: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
}
const lineRise: Variants = {
  hidden: { y: "108%" },
  shown: { y: "0%", transition: { duration: 0.9, ease: EASE_OUT } },
}

/**
 * "Fale comigo": entrada discreta, uma vez, quando o bloco chega à viewport.
 * Opacidade + 22px de subida; o texto vem logo depois do título. Em movimento
 * reduzido o MotionConfig do App remove o deslocamento e deixa só a opacidade.
 */
const messageStage: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.12 } },
}
const messageRise: Variants = {
  hidden: { opacity: 0, y: 22 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT } },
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
  const [emailUser, emailDomain] = email.split("@")
  const year = new Date().getFullYear()

  return (
    <section id="contato" className="closing" aria-labelledby="closing-title">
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

      {/* Seção 15: encerramento editorial — contato e rodapé */}
      <div className="connect-stage surface-dark">
        <div className="container">
          <div className="connect-top">
            <span className="section-label">
              <span />
              05 / Contato
            </span>
            <p className="connect-availability">
              <i aria-hidden="true" />
              Disponível para oportunidades
            </p>
          </div>

          <div className="connect-main">
            <m.div
              className="connect-message"
              variants={messageStage}
              initial="hidden"
              whileInView="shown"
              viewport={{ once: true, amount: 0.5 }}
            >
              <m.h3 className="connect-heading display-giant" variants={messageRise}>
                Fale comigo<span>.</span>
              </m.h3>
              <m.p variants={messageRise}>
                Estou aberto a oportunidades na área de tecnologia, especialmente estágio e
                posições iniciais.
              </m.p>
            </m.div>

            <div className="connect-contact">
              <p className="connect-kicker">Vamos conversar?</p>
              <ContactButton email={email} />
              <div className="connect-email">
                <a href={`mailto:${email}`}>
                  {emailUser}
                  <wbr />@{emailDomain}
                </a>
                <CopyEmailButton email={email} />
              </div>
            </div>
          </div>
        </div>

        <footer className="closing-footer" role="contentinfo">
          <div className="container closing-footer-inner">
            <div className="closing-signature">
              <a href="#inicio" className="brand" aria-label="Muryllo Douglas, voltar ao início">
                <BrandMark size={28} />
              </a>
              <p>Projetado e desenvolvido com atenção aos detalhes.</p>
            </div>
            <div className="closing-meta">
              <nav className="closing-footer-links" aria-label="Redes">
                <ExternalLink href={github} cursorLabel="Visitar">
                  GitHub <ArrowUpRight size={14} aria-hidden="true" />
                </ExternalLink>
                <ExternalLink href={linkedin} cursorLabel="Visitar">
                  LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
                </ExternalLink>
              </nav>
              <span className="closing-copy">© {year} Muryllo Douglas</span>
              <button type="button" className="closing-top" onClick={() => scrollToY(0)}>
                Voltar ao topo
                <ArrowUp aria-hidden="true" />
              </button>
            </div>
          </div>
        </footer>
      </div>
    </section>
  )
}
