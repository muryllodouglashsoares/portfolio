
## Redesign guiado por vídeo de referência

Estas regras valem para qualquer tarefa de redesign visual/motion deste portfólio.

### Fonte da verdade do design
- A referência visual é `docs/design-referencia/` (vídeo, frames e `MOTION_SPEC.md`). Leia `MOTION_SPEC.md` e os frames da seção antes de editar qualquer coisa.
- Os valores da spec (duração, easing, distâncias) são estimados. Ao implementar, compare o resultado com os frames e ajuste; registre no fim da seção correspondente do `MOTION_SPEC.md` os valores finais adotados.
- Recriar o **princípio** de cada efeito. Não copiar nome, textos, métricas, imagens ou projetos do vídeo.

### Conteúdo
- Todo texto, número e projeto exibido vem do conteúdo real do Muryllo (`src/data/*`, `projectsData.ts`). Não inventar métricas (clientes, anos de experiência, porcentagens de skills). Se faltar dado real, usar rótulo qualitativo ou perguntar.

### Escopo e arquitetura
- Trabalhar somente na raiz do projeto. **Ignorar a pasta aninhada `portfolio-main/portfolio-main/`** (cópia antiga).
- Uma seção/efeito por tarefa. Não refatorar o que não foi pedido.
- Reaproveitar a infraestrutura existente: `src/motion/` (`config.ts`, `scrollBus.ts`, `pointerBus.ts`, `smoothScroll.ts`), `motion/react`, `lenis`, e a intensidade global `--mi` (`--mi: 0` deve zerar todo movimento novo).
- Não adicionar dependências sem aprovação explícita.
- Tokens novos (gradientes, cores do vídeo) entram em `src/index.css`; nada de cores hard-coded em componentes.

### Qualidade
- `prefers-reduced-motion` e a preferência de efeitos já existente (`useEffectsPreference`) devem desligar/simplificar todo movimento novo.
- Animar apenas `transform` e `opacity` quando possível; `clip-path`/`blur` só em elementos pequenos.
- Mobile (375 px) sem overflow horizontal; decoração pesada reduzida ou removida.
- Navegação por teclado e foco visível preservados; contraste mínimo AA no texto.
- Antes de concluir: `pnpm build` sem erros e verificação visual no navegador (screenshot desktop 1280 px e mobile 375 px) comparada com os frames da seção.
- Um commit por seção, com mensagem descritiva.
