/**
 * Dados dos projetos exibidos na seção "Projetos".
 *
 * Os campos de cartão (descrição, tecnologias, status, links) vieram do antigo
 * `projectEntries` do App.tsx e não mudaram. `problem`, `features` e
 * `statusNote` alimentam a visualização expandida e foram resumidos de
 * `src/data/projects.ts` (campos "problem" e "features", descritos lá como
 * confirmados no README/código de cada repositório). Nada aqui é plano futuro:
 * o que ainda não existe aparece em `statusNote`.
 */

export const github = "https://github.com/muryllodouglashsoares"

export type CategoryId = "web" | "desktop" | "robotica" | "academico"
export type FilterId = "all" | CategoryId

export const categoryLabels: Record<CategoryId, string> = {
  web: "Web",
  desktop: "Desktop",
  robotica: "Robótica",
  academico: "Acadêmicos",
}

export const filterOrder: FilterId[] = [
  "all",
  "web",
  "desktop",
  "robotica",
  "academico",
]

export type FeaturedProject = {
  slug: string
  index: string
  title: string
  eyebrow: string
  description: string
  detail: string
  tech: string[]
  status: string
  image?: string
  /** Opcional: projetos sem repositório público não exibem o botão do GitHub. */
  repo?: string
  demo?: string
  /** Texto da barra do mockup quando o projeto não tem endereço público. */
  chromeLabel?: string
  accent: "red" | "white"
  categories: CategoryId[]
  problem: string
  features: string[]
  statusNote?: string
}

export const featuredProjects: FeaturedProject[] = [
  {
    slug: "lexcontract",
    index: "01",
    title: "LexContract",
    eyebrow: "Produto em destaque · Web",
    description:
      "Sistema de gestão de contratos jurídicos que centraliza clientes, documentos, pagamentos e auditoria, com isolamento entre escritórios.",
    detail:
      "Um projeto de ponta a ponta: interface, API própria, banco relacional, autorização por papéis, testes e pipeline de entrega.",
    tech: ["React", "TypeScript", "Fastify", "Prisma", "PostgreSQL"],
    status: "Concluído",
    image:
      "https://raw.githubusercontent.com/muryllodouglashsoares/law-contract-management/main/docs/screenshots/dashboard.webp",
    repo: `${github}/law-contract-management`,
    demo: "https://law-contract-management.pages.dev/",
    accent: "red",
    categories: ["web"],
    problem:
      "Pequenos escritórios de advocacia acompanham contratos, cobranças e documentos espalhados entre e-mail, WhatsApp, planilhas e pastas físicas, sem rastreabilidade.",
    features: [
      "Login com JWT e permissões por papel (ADMIN, LAWYER, ASSISTANT) verificadas no backend",
      "Isolamento de dados entre escritórios em toda leitura e escrita",
      "Modelos de contrato com variáveis, criação em etapas e versionamento do conteúdo",
      "Aceite eletrônico por link público de uso único (assinatura eletrônica simples, não ICP-Brasil)",
      "Documentos, parcelas de pagamento, notificações e Web Push",
      "Dashboard, busca global, filtros avançados e histórico de auditoria",
    ],
  },
  {
    slug: "tekidu",
    index: "02",
    title: "Tekidu",
    eyebrow: "Plataforma acadêmica · Web",
    description:
      "Plataforma de gestão acadêmica com experiências separadas para administradores, professores, estudantes e responsáveis.",
    detail:
      "Autenticação, dados acadêmicos, regras de acesso testadas e uma experiência mobile dedicada.",
    tech: ["React", "TypeScript", "Firebase Auth", "Firestore", "Vitest"],
    status: "Concluído",
    image:
      "https://raw.githubusercontent.com/muryllodouglashsoares/Tekidu/main/docs/screenshots/landing-page.png",
    repo: `${github}/Tekidu`,
    demo: "https://tekidu.pages.dev/",
    accent: "white",
    categories: ["web", "academico"],
    problem:
      "Informações acadêmicas ficam espalhadas entre planilhas e sistemas separados, sem um lugar único onde estudante, professor e administração enxerguem os mesmos dados.",
    features: [
      "Quatro perfis (administrador, professor, estudante e responsável), cada um com telas e permissões próprias",
      "Firebase Auth: login, primeiro acesso e recuperação de senha",
      "Notas, médias, boletim e frequência por sessão, com exportação em PDF e Excel",
      "Justificativas de falta com documento anexo e mensagens entre professores e estudantes",
      "Interface mobile dedicada, PWA instalável e painel de acessibilidade",
      "Regras de segurança do Firestore com suíte de testes própria (Vitest + Firebase Emulator)",
    ],
  },
  {
    slug: "laiser",
    index: "03",
    title: "LaiSER",
    eyebrow: "Monitoramento · Web em tempo real",
    description:
      "Central de monitoramento dos laboratórios de informática do IFPB Itaporanga, com o estado de cada computador, as ocorrências abertas e atualização em tempo real.",
    detail:
      "Desenvolvido para a minha escola: monorepo com interface em React, API em Fastify, banco PostgreSQL e comunicação em tempo real, com painéis para administrador e professor.",
    tech: ["React", "TypeScript", "Fastify", "Prisma", "PostgreSQL", "Socket.IO"],
    status: "Em desenvolvimento",
    accent: "white",
    chromeLabel: "acesso restrito · IFPB Itaporanga",
    categories: ["web", "academico"],
    problem:
      "Em laboratórios de informática, acompanhar o estado de cada computador e as ocorrências ainda abertas exige um ponto central de consulta, e não só avisos soltos.",
    features: [
      "Painel de monitoramento com laboratórios, computadores e estado de cada máquina (funcionando, em análise, com problema ou inativa)",
      "Núcleo visual central que resume, em tempo real, quantos computadores estão com problema",
      "Ocorrências em aberto e histórico, com situação (pendente, em análise) e data de atualização",
      "Aba de estatísticas dos laboratórios e das ocorrências",
      "Atualização em tempo real por Socket.IO, com indicador de conexão com o servidor",
      "Painéis separados para administrador e professor",
      "Ocorrências classificadas por tipo, severidade e origem, e QR Code por computador",
    ],
    statusNote:
      "Em desenvolvimento ativo: novos recursos ainda serão adicionados. Sistema de uso restrito, sem demonstração pública.",
  },
  {
    slug: "evidence-finder",
    index: "04",
    title: "Evidence Finder",
    eyebrow: "Desktop · Privacidade local",
    description:
      "Aplicação desktop para organizar e pesquisar PDFs, imagens, textos e conversas, com referência à fonte e exportação de evidências.",
    detail:
      "Processamento local, OCR e busca exata, semântica ou híbrida sobre projetos independentes.",
    tech: ["Tauri 2", "Rust", "React", "SQLite FTS5", "Tesseract"],
    status: "Concluído",
    image:
      "https://raw.githubusercontent.com/muryllodouglashsoares/evidence-finder/main/docs/screenshots/Dashboard.png",
    repo: `${github}/evidence-finder`,
    accent: "white",
    categories: ["desktop"],
    problem:
      "Encontrar uma informação específica em muitas capturas de tela, PDFs e conversas exige abrir arquivo por arquivo, e é difícil provar de onde veio cada trecho.",
    features: [
      "Projetos independentes, cada um com pasta, banco SQLite e índice próprios",
      "Importação de PNG, JPEG, TXT e PDF, com detecção de duplicatas por SHA-256",
      "Extração de texto e OCR local via Tesseract (instalado à parte)",
      "Pesquisa exata (SQLite FTS5), por significado (embeddings locais, com modelo instalado pelo usuário) e híbrida",
      "Exportação dos resultados em relatório PDF e manifest.json, com a fonte verificada por SHA-256",
    ],
    statusNote:
      "Versão 0.1.0, testada em Linux. Sem validação completa no Windows e sem instalador publicado.",
  },
  {
    slug: "gitflow-desktop",
    index: "05",
    title: "GitFlow Desktop",
    eyebrow: "Desktop · Developer tool",
    description:
      "Interface desktop para operar repositórios Git locais com branches, revisão de diff, commits seletivos e sincronização segura.",
    detail:
      "O núcleo em Rust executa o Git sem shell e confirma os resultados reais antes de reportar sucesso.",
    tech: ["Tauri", "Rust", "React", "TypeScript", "Git CLI"],
    status: "Concluído",
    repo: `${github}/gitflow`,
    accent: "white",
    categories: ["desktop"],
    problem:
      "Operações do Git pelo terminal exigem comandos precisos, e um descuido pode incluir arquivos indesejados em um commit ou enviar alterações para o destino errado.",
    features: [
      "Leitura do repositório: branch, estado, arquivos alterados e diffs, com preparados e não preparados separados",
      "Listagem, criação e troca de branches, com a troca bloqueada quando há alterações rastreadas",
      "Commit seletivo: só os arquivos marcados entram, com revisão do diff exato",
      "Diagnóstico de sincronização e fetch, pull e push com confirmação do destino",
      "Push sem --force; main e master exigem segunda confirmação, validada também no backend",
      "Importação de atualização por .zip com prévia, em branch dedicada",
      "Merge entre branches com prévia, detecção de conflitos e confirmação",
    ],
    statusNote:
      "Sem instalador: o app é executado em modo de desenvolvimento.",
  },
  {
    slug: "remote-phone",
    index: "06",
    title: "Remote-Phone",
    eyebrow: "Automação · Windows e celular",
    description: "Transforma um celular Android antigo em painel de controle de um notebook Windows pela rede Wi-Fi local.",
    detail: "Agente em Python no notebook e painel web no celular, sem aplicativo móvel nem nuvem.",
    tech: ["Python", "FastAPI", "JavaScript", "pytest"],
    status: "Concluído",
    image: "https://raw.githubusercontent.com/muryllodouglashsoares/Remote-Phone/main/docs/media/controle-paisagem.png",
    repo: `${github}/Remote-Phone`,
    accent: "white",
    categories: ["desktop", "web"],
    problem: "Ajustar volume, trocar de música ou abrir os programas de uma aula exige largar o que se está fazendo no teclado.",
    features: ["Volume, brilho (quando o hardware permite) e controle da mídia em reprodução", "Abertura de aplicativos instalados, atalhos fixos e controle de slides", "Pareamento por QR Code, nome local via mDNS e reconexão automática", "Desligar e reiniciar com confirmação validada no servidor", "Ícone na bandeja do Windows e Pomodoro no celular"],
    statusNote: "Testes automatizados com pytest e node --test. Integrações com Windows, Android, roteador e instalador não têm validação em ambiente real; as capturas usam serviços simulados.",
  },
  {
    slug: "bus-booking",
    index: "07",
    title: "Bus Booking",
    eyebrow: "Reservas · Web",
    description: "Rota Certa: plataforma de reserva de assentos em ônibus, com mapa de assentos e painel administrativo.",
    detail: "Reservas atômicas com transações do Firestore e regras de segurança, sem Cloud Functions.",
    tech: ["React", "TypeScript", "Firebase", "Three.js", "Vitest"],
    status: "Concluído",
    repo: `${github}/Bus-Booking`,
    demo: "https://bus-booking-4d3.pages.dev/",
    accent: "white",
    categories: ["web"],
    problem: "Reservas simultâneas não podem vender o mesmo assento duas vezes.",
    features: ["Escolha de assentos no mapa e reserva sem conta de passageiro, limitada a 6 por reserva", "Atomicidade por transações do Firestore, validada pelas regras de segurança", "Painel administrativo para ônibus, motoristas, viagens e reservas", "Página inicial com cena 3D em Three.js", "Testes de reservas, concorrência e acesso não autorizado no Firebase Emulator"],
    statusNote: "Sem App Check obrigatório nem limitação de taxa: proteção contra abuso é limitada.",
  },
]

export type ComplementaryProject = {
  name: string
  kind: string
  stack: string
  href: string
  categories: CategoryId[]
}

export const complementaryProjects: ComplementaryProject[] = [
  {
    name: "IFConnect",
    kind: "Plataforma acadêmica",
    stack: "JavaScript · Firebase",
    href: `${github}/plataforma-comunicacao`,
    categories: ["web", "academico"],
  },
  {
    name: "Savora",
    kind: "Landing page · restaurante fictício",
    stack: "React · TanStack Start",
    href: `${github}/savora-landing-page`,
    categories: ["web"],
  },
  {
    name: "FORJA",
    kind: "Landing page · studio fictício",
    stack: "React · TypeScript · Zod",
    href: `${github}/gym-landing-page`,
    categories: ["web"],
  },
  {
    name: "Mini Olimpíada",
    kind: "Robótica educacional",
    stack: "Python · LEGO Spike",
    href: `${github}/mini-robotics-competition`,
    categories: ["robotica", "academico"],
  },
  {
    name: "OdontoPrime",
    kind: "Landing page · clínica fictícia",
    stack: "React · TanStack Start",
    href: `${github}/clinica-landing-page`,
    categories: ["web"],
  },
  {
    name: "PokéExplorer",
    kind: "Trabalho escolar em equipe · PokéAPI",
    stack: "JavaScript · HTML · CSS",
    href: `${github}/Projeto_WEB`,
    categories: ["web", "academico"],
  },
  {
    name: "Woman Importance",
    kind: "Jogo top-down",
    stack: "GameMaker · GML",
    href: `${github}/gamer-make-project`,
    categories: ["desktop"],
  },
]

/** Id da âncora de um projeto principal (ex.: `projeto-lexcontract`). */
export const projectAnchor = (slug: string) => `projeto-${slug}`

export const matchesFilter = (
  categories: readonly CategoryId[],
  filter: FilterId,
) => filter === "all" || categories.includes(filter)

export const filterCount = (filter: FilterId) =>
  featuredProjects.filter((p) => matchesFilter(p.categories, filter)).length +
  complementaryProjects.filter((p) => matchesFilter(p.categories, filter))
    .length
