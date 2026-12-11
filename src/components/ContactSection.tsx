import { useRef } from "react"
import { ArrowUp, ArrowUpRight, BriefcaseBusiness, GitBranch, Mail } from "lucide-react"
import { m, useInView, type Variants } from "motion/react"
import { scrollToY } from "../motion/smoothScroll"
import { BrandMark } from "./brand/BrandMark"
import { ContactButton } from "./ContactButton"
import { ContactDotMatrix } from "./ContactDotMatrix"
import { CopyEmailButton } from "./CopyEmailButton"
import { ExternalLink } from "./ExternalLink"
import { GithubMark } from "./GithubMark"

const EASE_OUT = [0.16, 1, 0.3, 1] as const

const stage: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.11, delayChildren: 0.05 } },
}
/** Cada linha do título sobe de dentro de uma janela recortada (máscara). */
const lineRise: Variants = {
  hidden: { y: "108%" },
  shown: { y: "0%", transition: { duration: 1.05, ease: EASE_OUT } },
}
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT } },
}
const drawRule: Variants = {
  hidden: { scaleX: 0 },
  shown: { scaleX: 1, transition: { duration: 1.3, ease: EASE_OUT } },
}

/**
 * Encerramento do portfólio: contato e rodapé na mesma cena, sem corte entre
 * eles. O título grande é o protagonista; a matriz de pontos (Canvas) e a luz
 * vermelha ficam atrás, discretas, e reagem ao cursor.
 *
 * Mantém tudo do contato anterior: o botão magnético (ContactButton), a cópia
 * do e-mail (CopyEmailButton), GitHub, LinkedIn e a disponibilidade. O
 * `<footer>` fica dentro da seção, por isso recebe `role="contentinfo"`.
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
  const sectionRef = useRef<HTMLElement>(null)
  const revealed = useInView(sectionRef, { once: true, amount: 0.3 })
  const year = new Date().getFullYear()

  return (
    <section id="contato" className="closing" ref={sectionRef} aria-labelledby="closing-title">
      <div className="closing-field" aria-hidden="true">
        <ContactDotMatrix revealed={revealed} />
      </div>

      <div className="container closing-inner">
        <m.div variants={stage} initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.35 }}>
          <m.div className="section-label closing-label" variants={fadeUp}>
            <span />
            05 / Contato
          </m.div>
          <h2 id="closing-title" className="closing-title">
            <span className="closing-line">
              <m.span variants={lineRise}>Vamos construir</m.span>
            </span>
            <span className="closing-line">
              <m.span variants={lineRise}>
                algo <em>relevante?</em>
              </m.span>
            </span>
          </h2>
        </m.div>

        <m.div
          className="closing-body"
          variants={stage}
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.25 }}
        >
          <m.span className="closing-rule" variants={drawRule} aria-hidden="true" />
          <div className="closing-ask">
            <m.p variants={fadeUp}>
              Busco minha primeira oportunidade na área de TI — estágio ou posição inicial. Se o meu
              trabalho combina com o que você procura, vamos conversar.
            </m.p>
            <m.div className="closing-cta" variants={fadeUp}>
              <ContactButton email={email} />
              <span className="closing-status">
                <i aria-hidden="true" />
                Aberto a estágio e posição inicial
              </span>
            </m.div>
          </div>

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
    </section>
  )
}
