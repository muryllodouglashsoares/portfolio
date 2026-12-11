import { useEffect, useRef, useState } from "react"
import { ArrowRight } from "lucide-react"
import { intensity } from "../motion/config"
import { subscribePointer } from "../motion/pointerBus"
import { CURSOR_FX_QUERY, REDUCED_QUERY, watchQuery } from "../motion/prefs"
import { useMagnetic } from "../motion/useMagnetic"

const GREETING = "Olá."
const TYPE_INTERVAL_MS = 190
const REORG_DELAY_MS = 320

/**
 * Hero — Seção 1 do design de referência ("Hello.") aplicada ao conteúdo real.
 *
 * - Fundo branco puro (.surface-light), texto real no DOM desde o primeiro paint
 *   para preservar LCP e SEO.
 * - Sequência inicial: digitação de "Olá." com ponto vermelho e cursor, seguida
 *   da reorganização em duas colunas ("Olá. / Eu sou / Muryllo Douglas" à
 *   esquerda e apresentação objetiva à direita) enquanto a esfera gradiente
 *   sobe no canto inferior direito.
 * - Saída por círculo-máscara preto guiado pela rolagem (--leave de
 *   useSectionSeams), escalado por --mi.
 * - Em reduced-motion / data-effects="reduced", entra direto no estado final.
 */
export function Hero() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(REDUCED_QUERY).matches : false,
  )
  const [typedCount, setTypedCount] = useState(() => (reduced ? GREETING.length : 1))
  const [reorganized, setReorganized] = useState(() => reduced)

  const sectionRef = useRef<HTMLElement>(null)
  const ghostTopRef = useRef<HTMLSpanElement>(null)
  const ghostBottomRef = useRef<HTMLSpanElement>(null)
  const sphereRef = useRef<HTMLDivElement>(null)
  const ctaRef = useRef<HTMLAnchorElement>(null)

  useMagnetic(ctaRef, { moveSelf: false })

  useEffect(() => {
    return watchQuery(REDUCED_QUERY, (isReduced) => {
      setReduced(isReduced)
      if (isReduced) {
        setTypedCount(GREETING.length)
        setReorganized(true)
      }
    })
  }, [])

  useEffect(() => {
    if (reduced) return

    let count = 1
    let reorgTimer = 0
    const stepTimer = window.setInterval(() => {
      count += 1
      setTypedCount(count)
      if (count >= GREETING.length) {
        window.clearInterval(stepTimer)
        reorgTimer = window.setTimeout(() => setReorganized(true), REORG_DELAY_MS)
      }
    }, TYPE_INTERVAL_MS)

    return () => {
      window.clearInterval(stepTimer)
      window.clearTimeout(reorgTimer)
    }
  }, [reduced])

  // Parallax sutil por ponteiro (reaproveita pointerBus, só desktop/ponteiro fino).
  useEffect(() => {
    const ghostTop = ghostTopRef.current
    const ghostBottom = ghostBottomRef.current
    const sphere = sphereRef.current
    if (!ghostTop || !ghostBottom || !sphere) return

    let unsubscribe: (() => void) | null = null
    let vw = window.innerWidth
    let vh = window.innerHeight
    const onResize = () => {
      vw = window.innerWidth
      vh = window.innerHeight
    }

    const stopWatch = watchQuery(CURSOR_FX_QUERY, (enabled) => {
      if (!enabled) {
        unsubscribe?.()
        unsubscribe = null
        ghostTop.style.transform = ""
        ghostBottom.style.transform = ""
        sphere.style.transform = ""
        return
      }
      if (!unsubscribe) {
        unsubscribe = subscribePointer((frame) => {
          const k = intensity()
          if (!frame.inside || k === 0) {
            ghostTop.style.transform = ""
            ghostBottom.style.transform = ""
            sphere.style.transform = ""
            return
          }
          const nx = (frame.x / Math.max(vw, 1)) * 2 - 1
          const ny = (frame.y / Math.max(vh, 1)) * 2 - 1
          ghostTop.style.transform = `translate3d(${(nx * -10 * k).toFixed(2)}px, ${(ny * -6 * k).toFixed(2)}px, 0)`
          ghostBottom.style.transform = `translate3d(${(nx * 10 * k).toFixed(2)}px, ${(ny * 6 * k).toFixed(2)}px, 0)`
          sphere.style.transform = `translate3d(${(nx * -14 * k).toFixed(2)}px, ${(ny * -10 * k).toFixed(2)}px, 0)`
        })
      }
    })

    window.addEventListener("resize", onResize, { passive: true })
    return () => {
      window.removeEventListener("resize", onResize)
      stopWatch()
      unsubscribe?.()
    }
  }, [])

  const typingDone = typedCount >= GREETING.length

  return (
    <section
      ref={sectionRef}
      id="inicio"
      className="hero surface-light"
      aria-labelledby="hero-title"
      data-phase={reorganized ? "ready" : "typing"}
      data-typed={typingDone ? "done" : "active"}
      data-trail
    >
      {/* Palavras em contorno ao fundo (decorativas, sem custo de leitura) */}
      <div className="hero-bg-words" aria-hidden="true">
        <span ref={ghostTopRef} className="hero-bg-word hero-bg-word-top">
          Software
        </span>
        <span ref={ghostBottomRef} className="hero-bg-word hero-bg-word-bottom">
          Developer
        </span>
      </div>

      <div className="container hero-stage">
        <div className="hero-block">
          <h1 id="hero-title" className="hero-headline">
            <span className="hero-greeting" aria-label="Olá.">
              {GREETING.split("").map((char, index) => {
                const shown = index < typedCount
                const isDot = char === "."
                return (
                  <span
                    key={index}
                    className={`hero-type-char${isDot ? " is-dot" : ""}`}
                    data-shown={shown}
                    aria-hidden="true"
                  >
                    {char}
                  </span>
                )
              })}
              <span
                className="hero-caret"
                data-active={!reorganized}
                aria-hidden="true"
              />
            </span>

            <span className="hero-intro-row">
              <span className="hero-iam">Eu sou</span>
              <span className="hero-summary">
                Estudante do Técnico em Informática no IFPB, construindo software da interface ao
                banco de dados.
              </span>
            </span>

            <em className="hero-name">Muryllo Douglas</em>
          </h1>

          <div className="hero-meta">
            <a ref={ctaRef} href="#projetos" className="hero-cta-link">
              <span className="mag-inner">
                <span>Explorar projetos</span>
                <ArrowRight size={17} aria-hidden="true" />
              </span>
            </a>
            <p className="hero-status">
              <span aria-hidden="true" />
              Aberto a estágio · IFPB Itaporanga
            </p>
          </div>
        </div>
      </div>

      {/* Esfera gradiente no canto inferior direito + disco preto de transição por rolagem */}
      <div className="hero-sphere-anchor" aria-hidden="true">
        <div ref={sphereRef} className="hero-sphere-parallax">
          <div className="hero-sphere-ring" />
          <div className="hero-sphere">
            <span className="hero-sphere-dot" />
          </div>
        </div>
        <span className="hero-exit-disc" />
      </div>

      <a className="hero-scroll" href="#sobre" aria-label="Rolar para a seção Sobre">
        <span aria-hidden="true">
          <i />
        </span>
      </a>
    </section>
  )
}
