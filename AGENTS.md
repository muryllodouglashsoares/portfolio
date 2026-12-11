# figma-make-app

React + Vite + Tailwind CSS project running inside Figma Make.

## Development Server

A Vite development server is **already running** on `$PORT` (default 8443). You don't need to start it manually.

- Preview URL: The user can access the running app through the preview panel
- Hot reload: Changes to source files are reflected immediately

## Project Structure

This is the canonical project structure. Start with task-relevant files below. Only follow imports or inspect other files when required, when a documented path is missing, or when the repository contradicts this guide.

- `src/main.tsx` - React entrypoint; imports `src/index.css` and mounts `src/App.tsx` into the `#root` element
- `src/App.tsx` - Primary application component and the usual starting point for UI work
- `src/index.css` - Global CSS entrypoint and Tailwind CSS v4 import
- `index.html` - Vite HTML shell containing the `#root` element and loading `src/main.tsx`
- `package.json` - Project dependencies and the Vite build, development, preview, and formatting scripts
- `vite.config.ts` - Vite configuration with React, Tailwind CSS v4, and Figma Make plugins plus the `@` alias for `src`
- `.mise.toml` - Toolchain versions for Node.js and pnpm

## Dependencies

- Runtime: React 19 and React DOM 19
- Styling: Tailwind CSS v4 with the `@tailwindcss/vite` plugin
- Build tooling: Vite 8, TypeScript 5.7, and `@vitejs/plugin-react`
- Formatting: oxfmt

## Styling

This project uses **Tailwind CSS v4** through the `@tailwindcss/vite` plugin configured in `vite.config.ts`. `src/index.css` imports Tailwind with `@import 'tailwindcss';`. Use Tailwind utility classes directly in JSX and put global CSS or Tailwind v4 theme customization in `src/index.css`. This scaffold does not need a Tailwind config file or PostCSS config.

`src/main.tsx` imports `src/index.css`, so global font wiring belongs in `src/index.css`. Keep CSS `@import` statements first, then add any `@font-face` rules and font-family defaults there.

Tailwind emits utility classes in `@layer utilities`, and CSS outside any cascade layer overrides every layer regardless of specificity. Put global element styles, such as resets and defaults for `body`, headings, `button`, or `input`, inside `@layer base { ... }` so utility classes on those elements still apply. Tailwind's Preflight already applies `box-sizing: border-box`, removes default margins, and sets `font: inherit` on form controls, so do not repeat those rules.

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
