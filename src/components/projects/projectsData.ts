/**
 * Dados dos projetos exibidos na seção "Projetos".
 *
 * Os campos de cartão (descrição, tecnologias, status, links) vieram do antigo
 * `projectEntries` do App.tsx e não mudaram. `summary`, `problem`, `features` e
 * `statusNote` alimentam a interface "Mais informações" e são versões enxutas
 * dos textos de `src/data/projects.ts` (campos "problem" e "features",
 * confirmados no README/código de cada repositório). Nada aqui é plano futuro:
 * o que ainda não existe aparece em `statusNote`.
 *
 * A galeria (`galleryProjects`) segue a ordem do portfólio: os projetos
 * principais e, depois, os complementares até OdontoPrime. Os complementares
 * seguem em `complementaryProjects` (dados preservados) e entram na galeria
 * com o mesmo formato dos principais.
 */
import { projects as documentedProjects, statusLabel } from "../../data/projects"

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
  /** Descrição de uma linha (usada na linha do tempo). */
  description: string
  /** Frase curta do card da galeria. */
  blurb: string
  /** Resumo da interface "Mais informações": o que é, para quê e o diferencial. */
  summary: string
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
  /** Problema (ou objetivo, quando não há um problema documentado). */
  problem?: string
  /** Rótulo da seção `problem`. Padrão: "Problema que resolve". */
  problemLabel?: string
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
    blurb: "Gestão de contratos jurídicos com clientes, documentos, pagamentos e auditoria.",
    summary:
      "Sistema de gestão de contratos para pequenos escritórios de advocacia. Centraliza clientes, documentos, pagamentos e auditoria, com dados isolados entre escritórios. Projeto de ponta a ponta: interface, API própria, banco relacional e testes.",
    tech: ["React", "TypeScript", "Fastify", "Prisma", "PostgreSQL"],
    status: "Concluído",
    image:
      "https://raw.githubusercontent.com/muryllodouglashsoares/law-contract-management/main/docs/screenshots/dashboard.webp",
    repo: `${github}/law-contract-management`,
    demo: "https://law-contract-management.pages.dev/",
    accent: "red",
    categories: ["web"],
    problem:
      "Contratos, cobranças e documentos espalhados entre e-mail, WhatsApp, planilhas e pastas físicas, sem rastreabilidade.",
    features: [
      "Login com JWT e permissões por papel (ADMIN, LAWYER, ASSISTANT) verificadas no backend",
      "Isolamento de dados entre escritórios em toda leitura e escrita",
      "Modelos de contrato com variáveis e versionamento do conteúdo",
      "Aceite eletrônico por link público de uso único (assinatura simples, não ICP-Brasil)",
      "Documentos, parcelas de pagamento, notificações e Web Push",
      "Dashboard, busca global e histórico de auditoria",
    ],
  },
  {
    slug: "tekidu",
    index: "02",
    title: "Tekidu",
    eyebrow: "Plataforma acadêmica · Web",
    description:
      "Plataforma de gestão acadêmica com experiências separadas para administradores, professores, estudantes e responsáveis.",
    blurb: "Gestão acadêmica com perfis separados para administração, professores, estudantes e responsáveis.",
    summary:
      "Plataforma acadêmica para centralização de informações escolares, acompanhamento do desempenho dos alunos e integração entre professores, estudantes e responsáveis.",
    tech: ["React", "TypeScript", "Firebase Auth", "Firestore", "Vitest"],
    status: "Concluído",
    image:
      "https://raw.githubusercontent.com/muryllodouglashsoares/Tekidu/main/docs/screenshots/landing-page.png",
    repo: `${github}/Tekidu`,
    demo: "https://tekidu.pages.dev/",
    accent: "white",
    categories: ["web", "academico"],
    problem:
      "Informações acadêmicas distribuídas entre diferentes sistemas, dificultando o acompanhamento escolar.",
    features: [
      "Quatro perfis com permissões específicas",
      "Gestão de notas, médias e frequência, com exportação em PDF e Excel",
      "Justificativas de faltas e comunicação",
      "Interface mobile e PWA",
      "Regras de segurança do Firestore com testes automatizados (Vitest + Firebase Emulator)",
    ],
  },
  {
    slug: "laiser",
    index: "03",
    title: "LaiSER",
    eyebrow: "Monitoramento · Web em tempo real",
    description:
      "Central de monitoramento dos laboratórios de informática do IFPB Itaporanga, com o estado de cada computador, as ocorrências abertas e atualização em tempo real.",
    blurb: "Monitoramento em tempo real dos laboratórios de informática do IFPB Itaporanga.",
    summary:
      "Central de monitoramento dos laboratórios de informática do IFPB Itaporanga, com o estado de cada computador e as ocorrências abertas atualizados em tempo real. Monorepo com interface React, API Fastify e PostgreSQL, feito para a minha escola.",
    tech: ["React", "TypeScript", "Fastify", "Prisma", "PostgreSQL", "Socket.IO"],
    status: "Em desenvolvimento",
    accent: "white",
    chromeLabel: "acesso restrito · IFPB Itaporanga",
    categories: ["web", "academico"],
    problem:
      "Acompanhar o estado de cada computador e as ocorrências abertas exige um ponto central de consulta, e não só avisos soltos.",
    features: [
      "Painel com laboratórios e estado de cada máquina (funcionando, em análise, com problema ou inativa)",
      "Atualização em tempo real por Socket.IO, com indicador de conexão",
      "Ocorrências em aberto e histórico, classificadas por tipo, severidade e origem",
      "Estatísticas dos laboratórios e das ocorrências",
      "QR Code por computador",
      "Painéis separados para administrador e professor",
    ],
    statusNote: "Em desenvolvimento ativo. Uso restrito, sem demonstração pública.",
  },
  {
    slug: "evidence-finder",
    index: "04",
    title: "Evidence Finder",
    eyebrow: "Desktop · Privacidade local",
    description:
      "Aplicação desktop para organizar e pesquisar PDFs, imagens, textos e conversas, com referência à fonte e exportação de evidências.",
    blurb: "App desktop para pesquisar PDFs, imagens e conversas localmente, com a fonte de cada trecho.",
    summary:
      "Aplicação desktop para organizar e pesquisar PDFs, imagens, textos e conversas, com referência à fonte e exportação de evidências. Tudo é processado localmente, com OCR e busca exata, semântica ou híbrida.",
    tech: ["Tauri 2", "Rust", "React", "SQLite FTS5", "Tesseract"],
    status: "Concluído",
    image:
      "https://raw.githubusercontent.com/muryllodouglashsoares/evidence-finder/main/docs/screenshots/Dashboard.png",
    repo: `${github}/evidence-finder`,
    accent: "white",
    categories: ["desktop"],
    problem:
      "Achar uma informação em muitas capturas, PDFs e conversas exige abrir arquivo por arquivo, e é difícil provar de onde veio cada trecho.",
    features: [
      "Projetos independentes, cada um com pasta, banco SQLite e índice próprios",
      "Importação de PNG, JPEG, TXT e PDF, com detecção de duplicatas por SHA-256",
      "OCR local via Tesseract (instalado à parte)",
      "Busca exata (SQLite FTS5), por significado (embeddings locais) e híbrida",
      "Exportação em relatório PDF e manifest.json, com a fonte verificada por SHA-256",
    ],
    statusNote: "Versão 0.1.0, testada em Linux. Sem validação completa no Windows e sem instalador.",
  },
  {
    slug: "gitflow-desktop",
    index: "05",
    title: "GitFlow Desktop",
    eyebrow: "Desktop · Developer tool",
    description:
      "Interface desktop para operar repositórios Git locais com branches, revisão de diff, commits seletivos e sincronização segura.",
    blurb: "Interface desktop para operar repositórios Git com revisão de diff e sincronização segura.",
    summary:
      "Interface desktop para operar repositórios Git locais: branches, revisão de diff, commits seletivos e sincronização segura. O núcleo em Rust executa o Git sem shell e confirma o resultado real antes de reportar sucesso.",
    tech: ["Tauri", "Rust", "React", "TypeScript", "Git CLI"],
    status: "Concluído",
    repo: `${github}/gitflow`,
    accent: "white",
    categories: ["desktop"],
    problem:
      "No terminal, um descuido pode incluir arquivos indesejados em um commit ou enviar alterações para o destino errado.",
    features: [
      "Estado do repositório, arquivos alterados e diffs, com preparados e não preparados separados",
      "Branches: listar, criar e trocar, com troca bloqueada quando há alterações rastreadas",
      "Commit seletivo: só os arquivos marcados entram, com revisão do diff exato",
      "Fetch, pull e push com confirmação do destino; push sem --force",
      "main e master exigem segunda confirmação, validada também no backend",
      "Merge com prévia e detecção de conflitos; importação de atualização por .zip em branch dedicada",
    ],
    statusNote: "Sem instalador: o app é executado em modo de desenvolvimento.",
  },
  {
    slug: "remote-phone",
    index: "06",
    title: "Remote-Phone",
    eyebrow: "Automação · Windows e celular",
    description: "Transforma um celular Android antigo em painel de controle de um notebook Windows pela rede Wi-Fi local.",
    blurb: "Um celular Android antigo vira painel de controle de um notebook Windows pela rede local.",
    summary:
      "Transforma um celular Android antigo em painel de controle de um notebook Windows pela rede Wi-Fi local. Agente em Python no notebook e painel web no celular, sem aplicativo móvel nem nuvem.",
    tech: ["Python", "FastAPI", "JavaScript", "pytest"],
    status: "Concluído",
    image: "https://raw.githubusercontent.com/muryllodouglashsoares/Remote-Phone/main/docs/media/controle-paisagem.png",
    repo: `${github}/Remote-Phone`,
    accent: "white",
    categories: ["desktop", "web"],
    problem: "Ajustar volume, trocar de música ou abrir os programas de uma aula exige largar o que se está fazendo no teclado.",
    features: [
      "Volume, brilho (quando o hardware permite) e controle da mídia em reprodução",
      "Abertura de aplicativos, atalhos fixos e controle de slides",
      "Pareamento por QR Code, nome local via mDNS e reconexão automática",
      "Desligar e reiniciar com confirmação validada no servidor",
      "Ícone na bandeja do Windows e Pomodoro no celular",
    ],
    statusNote: "Testes automatizados com pytest e node --test. Integrações com Windows, Android, roteador e instalador não têm validação em ambiente real; as capturas usam serviços simulados.",
  },
  {
    slug: "bus-booking",
    index: "07",
    title: "Bus Booking",
    eyebrow: "Reservas · Web",
    description: "Rota Certa: plataforma de reserva de assentos em ônibus, com mapa de assentos e painel administrativo.",
    blurb: "Reserva de assentos em ônibus com mapa, painel administrativo e reservas atômicas.",
    summary:
      "Rota Certa: plataforma de reserva de assentos em ônibus, com mapa de assentos e painel administrativo. As reservas são atômicas, com transações do Firestore e regras de segurança, sem Cloud Functions.",
    tech: ["React", "TypeScript", "Firebase", "Three.js", "Vitest"],
    status: "Concluído",
    repo: `${github}/Bus-Booking`,
    demo: "https://bus-booking-4d3.pages.dev/",
    accent: "white",
    categories: ["web"],
    problem: "Reservas simultâneas não podem vender o mesmo assento duas vezes.",
    features: [
      "Escolha de assentos no mapa, sem conta de passageiro (até 6 por reserva)",
      "Atomicidade por transações do Firestore, validada pelas regras de segurança",
      "Painel administrativo para ônibus, motoristas, viagens e reservas",
      "Página inicial com cena 3D em Three.js",
      "Testes de reservas, concorrência e acesso não autorizado no Firebase Emulator",
    ],
    statusNote: "Sem App Check obrigatório nem limitação de taxa: proteção contra abuso limitada.",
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

/**
 * Projetos complementares que entram na galeria, em sequência aos principais
 * e até OdontoPrime. Nome, categorias e repositório vêm de
 * `complementaryProjects`; imagem, demonstração, tecnologias e status vêm de
 * `src/data/projects.ts`, a fonte documentada de cada projeto.
 */
const complementaryByName = (name: string) => {
  const found = complementaryProjects.find((project) => project.name === name)
  if (!found) throw new Error(`Projeto complementar não encontrado: ${name}`)
  return found
}
const documentedById = (id: string) => {
  const found = documentedProjects.find((project) => project.id === id)
  if (!found) throw new Error(`Projeto documentado não encontrado: ${id}`)
  return found
}

type GalleryExtras = Pick<FeaturedProject, "blurb" | "summary" | "features"> &
  Partial<Pick<FeaturedProject, "problem" | "problemLabel" | "statusNote" | "chromeLabel">>

function complementaryEntry(
  name: string,
  documentedId: string,
  slug: string,
  index: string,
  extras: GalleryExtras,
): FeaturedProject {
  const base = complementaryByName(name)
  const documented = documentedById(documentedId)
  return {
    slug,
    index,
    title: base.name,
    eyebrow: base.kind,
    description: documented.description,
    tech: documented.technologies,
    status: statusLabel[documented.status],
    image: documented.image,
    repo: base.href,
    demo: documented.demoUrl,
    accent: "white",
    categories: base.categories,
    ...extras,
  }
}

const complementaryGallery: FeaturedProject[] = [
  complementaryEntry("IFConnect", "ifconnect", "ifconnect", "08", {
    blurb: "Rede social acadêmica com feed, chat em tempo real e moderação.",
    summary:
      "Rede social acadêmica que centraliza a comunicação de uma instituição de ensino, com feed, chat em tempo real e painel de moderação. Tem níveis de acesso para alunos, professores e administradores e foi feita em JavaScript puro, sem framework.",
    problem:
      "Comunicação acadêmica fragmentada entre grupos de mensagem, murais e avisos soltos, sem um espaço institucional próprio.",
    features: [
      "Cadastro e login por e-mail/senha ou Google, com verificação de e-mail e recuperação de senha",
      "Feed com curtidas, upvotes, comentários e seguidores",
      "Chat privado e em grupo em tempo real, com notificações e indicador de não lidas",
      "Perfis com badges e conquistas",
      "Cargos (aluno, professor, administrador) com permissões distintas e painel de moderação",
    ],
    statusNote: "Permissões tratadas no código do cliente, sem backend próprio.",
    chromeLabel: "sem demonstração pública",
  }),
  complementaryEntry("Savora", "savora", "savora", "09", {
    blurb: "Landing page e cardápio digital de um restaurante fictício, com reservas integradas.",
    summary:
      "Landing page e cardápio digital de um restaurante fictício, com animação autoral na hero e reservas integradas de ponta a ponta. Peça de portfólio com foco em animação e performance.",
    problem:
      "Mostrar o que separa uma landing page bonita de uma entrega real: animação autoral, performance e um formulário que termina em algum lugar.",
    features: [
      "Hero com montagem animada do prato (só transform e opacity), com alternativa estática para movimento reduzido",
      "Cardápio digital por categoria, galeria, avaliações, FAQ e mapa do Google Maps",
      "Reservas: React Hook Form → server function → Make → Google Sheets → relatório em PDF",
    ],
    statusNote: "Dados do restaurante fictícios.",
  }),
  complementaryEntry("FORJA", "forja", "forja", "10", {
    blurb: "Landing page de um studio de treino fictício, com formulário validado e SEO técnico.",
    summary:
      "Landing page de um studio de treinamento fictício, com planos, depoimentos, FAQ e formulário de contato com captura de lead integrada.",
    problemLabel: "Objetivo",
    problem:
      "Entregar uma landing page no padrão de agência: identidade forte, formulário validado ponta a ponta, SEO técnico e cuidado com performance e acessibilidade.",
    features: [
      "Formulário com validação no cliente (React Hook Form + Zod) e no servidor (createServerFn), com honeypot anti-bot",
      "Integração real do formulário com Make → Google Sheets",
      "SEO estruturado: JSON-LD, Open Graph, canonical, sitemap.xml e robots.txt",
      "Manifest PWA com ícones, incluindo variante maskable",
      "Imagens com srcSet/sizes e dimensões explícitas para evitar CLS",
    ],
    statusNote: "Studio fictício, com imagens de banco de imagens. Testes automatizados apenas no handler do formulário (node:test).",
  }),
  complementaryEntry("Mini Olimpíada", "mini-olimpiada-robotica", "mini-olimpiada", "11", {
    blurb: "Robô seguidor de linha em LEGO Spike Prime, programado em blocos e em Python.",
    summary:
      "Robô seguidor de linha em LEGO Spike Prime, montado e programado para a Mini Olimpíada de Robótica do IFPB. Duas abordagens de leitura de linha foram desenvolvidas e comparadas.",
    problem:
      "Fazer um robô percorrer sozinho um trajeto marcado por uma linha, dentro das regras da competição.",
    features: [
      "Versão com 2 sensores de cor, programada em blocos",
      "Versão com 1 sensor de cor, programada em Python",
      "Documentação das regras da competição",
      "Registro fotográfico e em vídeo: iniciação, testes e conclusão da prova",
    ],
    chromeLabel: "registro da competição · IFPB",
  }),
  complementaryEntry("OdontoPrime", "odontoprime", "odontoprime", "12", {
    blurb: "Landing page de uma clínica odontológica fictícia, com SSR e SEO técnico.",
    summary:
      "Landing page de uma clínica odontológica fictícia, construída a partir de um design de referência e servida por SSR, com serviços, equipe, depoimentos e FAQ.",
    problemLabel: "Objetivo",
    problem: "Exercitar SSR, SEO técnico e a integração de um formulário com automação real.",
    features: [
      "Landing page completa renderizada via SSR",
      "Formulário integrado a webhook real (Make → Google Sheets), com modo demonstração automático",
      "Dados estruturados JSON-LD para Dentist e FAQPage",
      "sitemap.xml, robots.txt e manifest.json (PWA) com ícones",
    ],
    statusNote: "Clínica e dados fictícios.",
  }),
]

/**
 * Galeria horizontal: ordem do portfólio, do primeiro projeto principal até
 * OdontoPrime (o último). Projetos listados depois de OdontoPrime em
 * `complementaryProjects` não fazem parte da galeria.
 */
export const galleryProjects: FeaturedProject[] = [...featuredProjects, ...complementaryGallery]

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
