# PROMPTS PARA O ANTIGRAVITY

Use **modo Planning**, o modelo mais forte disponível, e rode **um prompt por vez**. Só vá para o próximo depois de revisar o resultado e fazer commit.
Antes do Prompt 0: copie esta pasta para `docs/design-referencia/` na raiz do projeto e cole o conteúdo de `AGENTS.addendum.md` no final do `AGENTS.md`.

## Mapa vídeo → seções do portfólio

| Vídeo | Seção do portfólio (`src/App.tsx`) | Prompt |
|---|---|---|
| Hello. (typewriter + círculo) | Hero (`Hero.tsx`) | 2 |
| About Me (anel, marquee, esferas) | `#sobre` | 3 |
| Números grandes + contadores circulares | `#sobre` (estatísticas reais) | 4 |
| Lista 01/02/03 + skills (anéis/barras) | `#engenharia` (stack e áreas) | 5 |
| My Works (carrossel + detalhe) | `#projetos` | 6 |
| Trajetória (linha com pontos, skills ↔ awards) | `#trajetoria` | 7 |
| Interested + Connect With Me | Contato | 8 |

> **Decisão de identidade (confirme antes do Prompt 1):** hoje o site é preto + vermelho (`--red: #e53935`). O vídeo usa gradiente magenta→violeta e alterna fundos branco/preto/gradiente. O plano abaixo assume: **manter o vermelho como cor de acento e partida do gradiente**, adicionando violeta como segunda cor, e adotar a alternância de fundos do vídeo. Se preferir copiar a paleta do vídeo inteira, diga no Prompt 1.

---

## Prompt 0 — Auditoria (sem editar nada)

```
Leia AGENTS.md, docs/design-referencia/MOTION_SPEC.md e os frames em docs/design-referencia/frames/.
Depois leia src/App.tsx, src/index.css, src/motion/*, src/hooks/useEffectsPreference.ts e os componentes de src/components/sections e src/components/portfolio.

NÃO edite nenhum arquivo. Entregue um relatório com:
1. Quais componentes são de fato usados em produção (rotas, App.tsx) e quais são legado/duplicados.
2. Mapa seção do vídeo → seção/componente do portfólio.
3. O que da infraestrutura de motion existente (scrollBus, pointerBus, --mi, motion/react, lenis) posso reaproveitar para cada efeito.
4. Riscos de performance e de acessibilidade.
5. Ordem de implementação sugerida e quais arquivos cada etapa tocaria.
Pare e aguarde minha aprovação.
```

## Prompt 1 — Tokens e base visual

```
Implemente apenas a base visual descrita na seção "0. Linguagem visual geral" do MOTION_SPEC.md.
- Em src/index.css: tokens de cor (preto #070707, branco, gradiente padrão, violeta), tokens de easing/duração da tabela da seção 16, e utilitários para fundos de seção (claro, escuro, gradiente).
- Tipografia: títulos de seção em peso 800–900 com escala fluida; sugerir (sem instalar) fonte equivalente à do vídeo e usar uma já disponível no projeto se não houver.
- Não altere layout das seções ainda. Respeite --mi e prefers-reduced-motion.
Critérios de aceite: pnpm build passa; nenhuma regressão visual nas seções atuais; screenshots desktop/mobile anexados.
```

## Prompt 2 — Hero (seção 1 do spec)

```
Aplique a seção 1 (Hello.) do MOTION_SPEC.md ao Hero, usando os frames docs/design-referencia/frames/01-hero_*.
Mantenha meu conteúdo e meu nome reais. Typewriter da saudação, reorganização do bloco, e transição de saída por círculo-máscara para a próxima seção.
Reaproveite useHeroTypography/pointerBus se fizer sentido. Sem novas dependências.
Fallback: em reduced-motion, mostrar o estado final com fade curto.
Aceite: LCP não piora (o texto real existe no DOM desde o primeiro paint), screenshot comparando com os frames.
```

## Prompt 3 — Sobre (seção 2)

```
Aplique a seção 2 (About Me) do MOTION_SPEC.md em #sobre, com os frames 02-about_*.
Anel gradiente no título, texto de fundo em marquee alternado (decorativo, aria-hidden), esferas gradiente, bio real entrando com stagger.
Não invente informações; use o texto atual da seção.
```

## Prompt 4 — Números e contadores (seções 3 e 4)

```
Aplique as seções 3 e 4 do spec (número gigante com clip-reveal; contadores com texto circular girando) usando frames 03-* e 04-*.
Use SOMENTE números verdadeiros que já existam no projeto ou que eu confirmar (ex.: quantidade de projetos publicados, tempo de estudo de programação). Se faltar dado, liste as opções e pergunte antes de implementar.
Contagem animada de 0 até o valor ao entrar na viewport, uma única vez.
```

## Prompt 5 — Engenharia: lista e skills (seções 5, 8 e 9)

```
Aplique as seções 5, 8 e 9 do spec em #engenharia com frames 05-*, 08-*, 09-*.
- Lista 01/02/03 com item ativo sólido e inativos em contorno, ligada ao scroll.
- Skills: use anéis OU barras (escolha a que melhor encaixa e justifique), SEM porcentagens inventadas: use níveis qualitativos (Base / Intermediário / Avançado) ou dados reais que eu aprovar.
Os dados vêm de src/data/ (techIcons/techNetwork/portfolio). Mantenha o StackExplorer funcional.
```

## Prompt 6 — Projetos (seções 10, 11, 12 e 13)

```
Aplique as seções 10 a 13 do spec em #projetos com frames 10-* a 13-*.
- Título "Projetos" com revelação letra a letra.
- Carrossel horizontal de cards verticais com os meus projetos reais (projectsData.ts), card focado destacado.
- Detalhe do projeto em layout dividido (imagem + painel gradiente), alternando lado/tema entre projetos, com selo de ano vertical.
- Imagens em grayscale que ganham cor no hover/foco.
Preserve a rota projects.$slug.tsx, ProjectLightbox e a acessibilidade por teclado. Em mobile, o carrossel vira lista com snap horizontal simples.
```

## Prompt 7 — Trajetória (seção 6)

```
Aplique a seção 6 (linha horizontal com dois rótulos e esfera central) à #trajetoria com frames 06-*. Os rótulos devem refletir meu conteúdo real (ex.: "formação" ↔ "conquistas"), usando os dados já existentes na seção. Reaproveite useTimelineTrail se fizer sentido.
```

## Prompt 8 — Contato (seções 14 e 15)

```
Aplique as seções 14 e 15 do spec ao Contato com frames 14-* e 15-*.
Frase de CTA gigante com anel de texto circular girando atrás; bloco "Fale comigo" com esfera gradiente, linhas topográficas sutis e links reais (GitHub, LinkedIn, e-mail) entrando um por um.
Mantenha CopyEmailButton e os links atuais.
```

## Prompt final — Revisão geral

```
Faça uma revisão final sem criar features novas: rode pnpm build, teste em 375 px e 1280 px, verifique reduced-motion, navegação por teclado, contraste, CLS e peso do bundle.
Liste problemas por severidade e corrija apenas os críticos. Atualize os valores finais de motion no MOTION_SPEC.md.
```
