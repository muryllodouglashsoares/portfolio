import { ArrowUpRight } from "lucide-react"
import { m, type Variants } from "motion/react"
import { ExternalLink } from "../ExternalLink"
import { pad } from "./ProjectPresentation"
import { categoryLabels, complementaryProjects } from "./projectsData"

/** "JavaScript · Firebase" → ["JavaScript", "Firebase"] (os dados continuam como estão). */
const splitStack = (stack: string) => stack.split("·").map((item) => item.trim())

const EASE_OUT = [0.16, 1, 0.3, 1] as const

/**
 * O traço superior de cada linha se desenha uma vez e o conteúdo acompanha, em
 * sequência curta. É a mesma linguagem do traço vermelho dos títulos de seção,
 * sem movimento de entrada em cada elemento.
 */
const listVariants: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.07 } },
}
const ruleVariants: Variants = {
  hidden: { scaleX: 0 },
  shown: { scaleX: 1, transition: { duration: 0.9, ease: EASE_OUT } },
}
const contentVariants: Variants = {
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: { duration: 0.6, delay: 0.25, ease: EASE_OUT } },
}

/**
 * Projetos complementares: lista editorial, um por linha, que aproveita a
 * largura (nome em destaque, tecnologias identificadas uma a uma, categoria) e
 * deixa o hover discreto: o nome recua 6px, um traço vermelho cresce na base e
 * a seta avança. Nada aqui anima sem ação do visitante, exceto o traço inicial.
 */
export function ComplementaryProjects() {
  return (
    <>
      <div className="pg-synthesis-band surface-gradient" aria-hidden="true">
        <div className="container pg-synthesis-inner">
          <p className="pg-synthesis-quote display-giant">
            Código real, problemas reais, engenharia na prática.
          </p>
        </div>
      </div>
      <div className="container">
        <div className="complementary">
        <div className="complementary-heading reveal-item">
          <div>
            <span className="section-label">Projetos complementares</span>
            <h3>Outros experimentos e entregas</h3>
          </div>
          <p>Projetos que documentam a evolução em web, produto e robótica.</p>
        </div>
        <m.ol
          className="complementary-list"
          variants={listVariants}
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.25 }}
        >
          {complementaryProjects.map((project, index) => (
            <m.li key={project.name} className="mini-item">
              <m.span className="mini-rule" variants={ruleVariants} aria-hidden="true" />
              <m.div variants={contentVariants}>
                <ExternalLink
                  href={project.href}
                  className="mini-project"
                  cursorLabel="Repositório"
                >
                  <span className="mini-index">{pad(index + 1)}</span>
                  <span className="mini-name">
                    <strong>{project.name}</strong>
                    <small>{project.kind}</small>
                  </span>
                  <span className="mini-stack">
                    {splitStack(project.stack).map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </span>
                  <span className="mini-kind">
                    {project.categories.map((id) => categoryLabels[id]).join(", ")}
                  </span>
                  <ArrowUpRight className="mini-arrow" aria-hidden="true" />
                </ExternalLink>
              </m.div>
            </m.li>
          ))}
        </m.ol>
      </div>
    </div>
    </>
  )
}
