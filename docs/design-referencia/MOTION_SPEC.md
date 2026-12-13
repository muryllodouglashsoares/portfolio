# MOTION_SPEC — Design de referência (videoplayback.mp4)

> Fonte: vídeo 640×360, 18 fps, 103 s. Frames em `frames/` (nome = seção + segundo do vídeo, ex.: `01-hero_s003.jpg`).
> **Valores de duração, easing e distância são ESTIMADOS** a partir de frames a 1 fps. Cores foram medidas nos pixels.
> Regra: extrair o princípio de cada efeito e recriá-lo com o conteúdo do Muryllo. Não copiar textos, nome ("Shubham"), imagens ou projetos do vídeo.

## 0. Linguagem visual geral

- **Alternância de fundos por seção**: branco puro ↔ preto (#070707) ↔ gradiente magenta→violeta. Cada seção troca de fundo com uma transição de "máscara" (círculo que cresce / faixa de gradiente que varre).
- **Tipografia**: sans geométrica pesada (estilo Montserrat 800–900) para títulos gigantes; corpo pequeno em peso 400–500. Títulos de seção ocupam quase toda a largura.
- **Paleta medida**:
  - Preto base: `#070707`
  - Branco: `#FFFFFF`
  - Magenta/rosa vivo: `~#E1004F` a `#B60078`
  - Violeta: `~#6C1AE1`, `#7E0BC0`, `#611CF3`
  - Gradiente padrão: `linear-gradient(135deg, #E1004F 0%, #AA2791 50%, #6C1AE1 100%)`
- **Formas recorrentes**: esfera/anel com gradiente (decoração e transição), círculos de contorno fino, linhas topográficas (contour lines) sutis ao fundo, texto gigante repetido em baixa opacidade como textura.
- **Barra de navegação**: logo à esquerda, 4 links à direita (About, Skill, Work, Experience), pequeno, fixo, sempre visível; um pequeno retângulo vermelho no topo central funciona como indicador de seção.

## 1. Hero — "Hello." (0–5 s) · frames `01-hero_*`

- Fundo branco. Texto "Hello" é **digitado** letra a letra (efeito typewriter com cursor), ponto final em vermelho/rosa.
- Em seguida o bloco se reorganiza: "Hello. / I am / *Nome*" (nome em itálico) à esquerda, subtítulo pequeno à direita.
- Uma esfera gradiente sobe do canto inferior direito; no final (s5) ela **cresce como círculo de máscara preto** engolindo a tela para revelar a próxima seção.
- Gatilho: carregamento. Duração estimada: typewriter ~1,2 s; reorganização ~0,6 s; círculo ~0,9 s, easing `cubic-bezier(.76,0,.24,1)`.

## 2. About — "About Me" (5–15 s) · `02-about_*`

- Título "About" dentro de um **anel gradiente** gigante; vira "About Me" em branco sobre preto.
- Fundo: texto "ABOUT ME" repetido em linhas, cinza muito escuro, **deslizando horizontalmente** (marquee em sentidos alternados por linha).
- Entra uma esfera gradiente à esquerda (se divide em duas esferas sobrepostas: rosa + violeta) e o texto de bio à direita, com nome em magenta e linha vertical fina.
- Gatilho: scroll. Texto da bio entra com fade + translateY ~16 px, stagger ~80 ms.

## 3. Números grandes — "2.5 years in the field" (15–19 s) · `03-anos-de-campo_*`

- Transição: faixa gradiente varre de baixo para cima sobre fundo branco.
- Número gigante preto sobe de dentro de uma "janela" (revelação por clip: o texto sobe de baixo da linha de base). Palavras seguintes ("years", "in the field") entram uma a uma com o mesmo clip-reveal.
- Fundo gradiente magenta→violeta.

## 4. Contadores com texto circular (20–25 s) · `04-contadores-circulares_*`

- Fundo preto. Dois números grandes (ex.: 42 e 47) cinza/branco com **texto girando em elipse** ao redor ("happy customers", "completed works"). O texto em volta rotaciona lentamente (loop, ~12–20 s por volta); o número conta de 0 até o valor ao entrar.
- Implementar com SVG `<textPath>` + `animateTransform` ou CSS rotate.

## 5. Lista de serviços/áreas (25–31 s) · `05-servicos-lista_*`

- Fundo gradiente → preto. Três linhas "01. / 02. / 03." em tipografia pesada. **Item ativo = branco sólido; inativos = só contorno/baixa opacidade**. O destaque percorre 01 → 02 → 03 (scroll-linked ou temporizado).
- Rótulo vertical pequeno ("our services") na lateral direita, rotacionado 90°.
- Subtítulo abaixo do ativo ("Transform your thinking into visual").

## 6. Skills ↔ Awards (31–34 s) · `06-skills-awards_*`

- Fundo preto, esfera gradiente central com linha horizontal fina atravessando e dois pontos brancos nas extremidades. Rótulos "skills" à esquerda e "awards" à direita, com detalhes pequenos embaixo.
- Halos de gradiente desfocado ao redor da esfera; a esfera cresce ao final (transição para a próxima seção).

## 7. "My Skills" (34–37 s) · `07-my-skills_*`

- Fundo violeta/magenta com linhas topográficas. Título é **revelado letra por letra** (a última letra aparece com atraso — "My Skil" → "My Skills"). Esferas pretas e rosa flutuam com parallax leve.

## 8. Skills em anéis (37–42 s) · `08-skills-circulos_*`

- Fundo branco, título espaçado "S O F T W A R E  S K I L L S" em magenta. 4 anéis de progresso (SVG `stroke-dashoffset`) preenchendo de 0 até a % (69 / 26 / 73 / 35), cada um com cor diferente (magenta→violeta). Número no centro, nome abaixo com linha fina.
- Anéis preenchem em sequência (stagger ~150 ms), duração ~1,2 s, easing `ease-out`.

## 9. Skills em barras (43–48 s) · `09-skills-barras_*`

- Fundo preto, barras horizontais com gradiente magenta→violeta crescendo da esquerda; rótulo dentro da barra, eixo 0–100 embaixo em cinza.
- Barras crescem em stagger (~120 ms), ~1 s, easing `cubic-bezier(.22,1,.36,1)`. Depois um círculo gradiente cresce e cobre a tela (transição).

## 10. "My Works" (49–52 s) · `10-my-works_*`

- Fundo violeta saturado (`~#611CF3`), círculos concêntricos de contorno, esferas rosa/laranja/preta como decoração. Título revelado letra a letra. Decoração com parallax suave.

## 11. Carrossel horizontal de projetos (52–60 s) · `11-carrossel_*`

- Fundo preto. Faixa horizontal de cards verticais (proporção ~3:5) com título pequeno embaixo. A faixa **desliza horizontalmente** (scroll ou autoplay) e o card focado escala/destaca; ao selecionar, o card expande para a página de detalhe.

## 12. Detalhe de projeto (61–83 s) · `12-projeto-detalhe_*`

- Layout dividido: imagem do projeto à esquerda (ou direita, alterna entre projetos), painel com gradiente + título + descrição do outro lado. Selo de ano em vertical (caixa magenta/violeta com texto rotacionado 90°).
- Transição entre projetos: painel colorido **varre lateralmente** e o conteúdo novo entra; imagem sobe com leve escala (1.05→1) e fade.
- Variante: fundo branco com título preto e painel violeta (alternância clara/escura entre projetos).

## 13. Transição final de projetos (85–92 s) · `13-transicao-projetos_*`

- Imagens em tons de cinza (grayscale) com texto vertical (#hashtags) → ao passar o mouse/entrar, **ganham cor**. Colagem de miniaturas com texto "We don't follow trends. We create them." sobre faixa gradiente.

## 14. CTA — "Interested in working with me?" (91–96 s) · `14-interested_*`

- Fundo branco, frase em caixa-alta gigante preto. Um **anel de texto circular** (a mesma frase, em magenta/violeta) gira ao fundo atrás do texto. Um semicírculo preto sobe de baixo ao final (transição).

## 15. Contato — "Connect With Me" (97–103 s) · `15-connect_*`

- Fundo preto com linhas topográficas vermelhas finas e elipses brancas de contorno. Esfera gradiente grande à esquerda com "Connect With Me" por cima; esferas menores (violeta, laranja) em órbita sutil. Links sociais (YouTube, Instagram, LinkedIn, ...) entram um por um à direita; o último fica em destaque.

## 16. Princípios de motion (valem para tudo)

| Item | Valor sugerido (estimado) |
|---|---|
| Easing padrão de entrada | `cubic-bezier(.22,1,.36,1)` |
| Easing de transição de seção | `cubic-bezier(.76,0,.24,1)` |
| Duração entrada de texto | 600–800 ms |
| Stagger entre itens | 80–150 ms |
| Deslocamento de entrada | 16–40 px (translateY) |
| Transição entre seções | 800–1100 ms, máscara circular ou varredura |
| Marquee de fundo | 30–60 s por ciclo, sentidos alternados |
| Texto circular | 12–20 s por volta, linear, infinito |

## Valores finais adotados (implementação)

- **Seção 0 (Base e Navbar):** paleta híbrida mantendo `--red: #e53935` e `--red-deep: #b91c1c` como acento principal e partida do gradiente (`--grad-brand: linear-gradient(135deg, #e53935 0%, #b81d6d 48%, #6c1ae1 100%)`), alternância `.surface-light` (`#ffffff`), `.surface-dark` (`#070707`), `.surface-gradient` e `.surface-violet` (`#4b12c8 → #611cf3 → #9218b5`), indicador central `.nav-section-pill` e adaptação automática da barra em `#inicio`. Tokens em `src/index.css`: `--ease-enter: cubic-bezier(0.22, 1, 0.36, 1)`, `--ease-section: cubic-bezier(0.76, 0, 0.24, 1)`, `--dur-enter: 700ms`, `--dur-marquee: 42s`, `--dur-orbit: 16s`.
- **Seção 1 (Hero):** typewriter de `"Olá."` (`190 ms` por caractere, ponto final em `--red`), reorganização em `320 ms` após digitação (`650 ms` com `--ease-enter`), palavras em contorno (`Software` / `Developer`) ligadas ao `pointerBus`, esfera gradiente com órbita no canto inferior direito e disco preto `.hero-exit-disc` escalando via `transform: scale(...)` a partir de `--leave` (`useSectionSeams`), zerado quando `--mi: 0`.
- **Seção 2 (Sobre):** anel gradiente no título (`--grad-brand` via `mask`), marquee `"SOBRE MIM"` em 5 linhas alternadas (`42s linear infinite`, `aria-hidden="true"`), duas esferas em parallax por `--sp` (`useScrollDepth`), identidade em `--red` e bio real com stagger de `80 ms`.
- **Seções 3 e 4 (Números e Contadores):** número real `14` (`featuredProjects.length + complementaryProjects.length`) com clip-reveal (`760 ms`, stagger `110 ms` / `210 ms`) sobre `--grad-brand`; contadores circulares (`7` projetos principais e `5` com testes automatizados de `src/data/projects.ts`) com contagem única (`1100 ms` ease-out cúbico) e SVG `<textPath>` girando em `16s linear infinite`.
- **Seções 5, 7 e 9 (Engenharia):** lista `01`–`04` ligada a `scrollBus` (ativo sólido branco, inativos em contorno `-webkit-text-stroke`) com navegação por abas/teclado; título `"Minhas Skills"` em revelação por letra (`35 ms` de stagger) e barras horizontais em `--grad-brand` (`900 ms`, stagger `110 ms`) usando `scaleX` e contagem real de projetos de `TECH_TO_PROJECTS` (sem porcentagens inventadas).
- **Seções 10–13 (Projetos):** banner introdutório violeta com anéis/esferas em `--sp`, carrossel horizontal de cards verticais (`3 / 4.4`, grayscale → cor em hover/foco/ativo, snap horizontal no mobile), vitrine com selo vertical (`index · status`), alternância claro/escuro entre projetos e faixa síntese em gradiente antes dos complementares.
- **Seção 6 (Trajetória):** bloco central com esfera gradiente, halos radiais sem `blur` pesado, linha horizontal com dois pontos (`Formação` ↔ `Conquistas`) e `Timeline` em grade de 6 colunas alinhada a `useTimelineTrail`.
- **Seções 14 e 15 (Contato):** faixa branca com `"VAMOS CONSTRUIR ALGO JUNTOS?"` e anel SVG girando (`18s linear infinite`), semicírculo preto na base, cena `"Fale comigo"` com linhas topográficas SVG, esfera gradiente à esquerda e links reais (`mailto`, `CopyEmailButton`, `GitHub`, `LinkedIn`) à direita.

## 17. Acessibilidade e desempenho (obrigatório)

- `prefers-reduced-motion: reduce` → sem marquee, sem rotação, sem typewriter; entradas viram fade simples (≤150 ms).
- Animar apenas `transform` e `opacity` sempre que possível; `clip-path` e `filter: blur` só em elementos pequenos e com `will-change` temporário.
- Mobile: reduzir esferas decorativas e desativar parallax.
- Conteúdo textual real no DOM (SEO); animações não podem esconder informação sem JS.
- Sem dependências pagas. Se for necessária uma lib de animação, usar a que já existe no `package.json`; caso contrário CSS + IntersectionObserver.

---

## Substituição: vitrine de projetos (seções 10–13)

A apresentação descrita nas seções 10–13 (banner violeta, carrossel de cards verticais, catálogo fixado e lista de complementares) foi **substituída por uma única experiência**: `ProjectsGallery` + `hooks/useProjectsStage.ts` + `motion/showcase.css`. Os componentes e estilos antigos foram removidos.

Valores adotados (desktop ≥ 768 × 560, movimento permitido):

- Container alto (`100svh + introdução + percurso + folga`) com palco `sticky` de 100svh.
- **Introdução** = 1,2 × altura da janela de scroll. Canais em `u` (0…1): título `0,03→0,24`, faixa visível `0,14→0,24`, faixa cresce `0,20→0,60` (de ~320 px a 100% da viewport, `scaleY`), decoração `0,50→0,66` (recua a 50% ao acoplar), título acopla `0,58→0,84`, cards entram `0,70→1`. Tudo `smoothstep`, só `transform`/`opacity`.
- **Percurso**: 1 px de scroll = 1 px de `translateX` na trilha. **Folga**: 0,22 × altura da janela.
- Card: `clamp(300px, min(28vw, 54svh), 460px)` de largura, imagem 16:10; hover `scale(1,015)` + borda 14% → 55% + imagem mais clara (≤ 320 ms).
- `prefers-reduced-motion`, celular ou janela baixa: os mesmos cards em faixa com rolagem horizontal nativa (`scroll-snap`), sem sticky e sem capturar a rolagem vertical.
- "Fale comigo": opacidade + 22 px, 0,8 s, uma vez (`ContactSection`).
- Foco dos cards da galeria: contorno branco de 2 px (o `--red-soft` não atinge 3:1 sobre a faixa violeta).
