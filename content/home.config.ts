/**
 * BIRO.mov — conteúdo editável da Home.
 *
 * Tudo que aparece na página inicial e você pode querer trocar mora AQUI:
 * contato, redes, showreel, trabalhos em destaque, sobre, clientes, workflow.
 *
 * Regra: só existem textos aprovados. O que ainda não foi definido está como
 * placeholder em [COLCHETES] — troque pelo conteúdo real.
 * (A biblioteca completa em /work vem de content/videos.json, não daqui.)
 */

/* ------------------------------------------------------------------ contato */
export const CONTACT = {
  phoneDisplay: "(47) 99207-4245",
  phoneE164: "5547992074245", // DDI + DDD + número, só dígitos (usado em tel: e wa.me)
  email: "gconduta.araujo@gmail.com",
  instagramUrl: "https://instagram.com/biro.mov",
  instagramHandle: "@biro.mov",
  youtubeUrl: "https://www.youtube.com/@otiobiro",
} as const;

export const whatsappUrl = `https://wa.me/${CONTACT.phoneE164}`;
export const telUrl = `tel:+${CONTACT.phoneE164}`;
export const mailUrl = `mailto:${CONTACT.email}`;

/* ------------------------------------------------------------- textos aprovados */
export const COPY = {
  heroTagline: [
    "Transformo ideias em",
    "experiências imersivas,",
    "marcando sua presença no mundo.",
  ],
  heroStatement: ["Reimaginando a vida", "com visual, som e ritmo."],
  cta: "Começar um projeto",
  scroll: "Role para explorar",
  contactHeadline: "Pronto para conquistar o seu espaço no mundo?",
  contactSub: "Me conte sobre o seu projeto e a sua visão, e eu volto com um plano para tirar a sua ideia do papel.",
  seeAllWorks: "Ver todos os trabalhos",
  seeProject: "Ver projeto",
} as const;

/* ----------------------------------------------------------- formulário de contato */
export const CONTACT_FORM = {
  cardTitle: "Fale comigo",
  cardSub: "Preencha o formulário e eu respondo em até 24 horas.",
  statusLabel: "Disponível agora",
  nameLabel: "Nome",
  namePlaceholder: "Seu nome",
  emailLabel: "E-mail",
  emailPlaceholder: "seu@email.com",
  typeLabel: "Tipo de projeto", // opcional; vai no assunto do e-mail
  typePlaceholder: "Selecione",
  typeOptions: ["Conteúdo para redes", "Vídeo institucional", "Evento / documental", "Imóveis", "Outro"],
  whatsappLabel: "WhatsApp (opcional)",
  whatsappPlaceholder: "(47) 99999-9999",
  messageLabel: "Mensagem",
  messagePlaceholder: "Conte sobre seu projeto...",
  submitLabel: "Enviar mensagem",
} as const;

/* --------------------------------------------------------------- navegação */
export const NAV = {
  col1: [
    { label: "Início", href: "/#inicio" },
    { label: "Show reel", href: "/#showreel" },
    { label: "Trabalhos", href: "/#trabalhos" },
  ],
  col2: [
    { label: "Sobre", href: "/#sobre" },
    { label: "Como trabalho", href: "/#como-trabalho" },
    { label: "Contato", href: "/#contato" },
  ],
} as const;

/* ---------------------------------------------------------------- hero */
export const HERO = {
  /** Recorte do retrato (PNG/WebP transparente). Troque o arquivo em public/branding/. */
  figure: "/branding/biro-cutout.webp",
  figureAlt: "Retrato de Biro",
  // BIRO + descritor (DIREÇÃO / AUDIOVISUAL) são contornos da American Captain gerados por
  // scripts/build-brandmark.mjs — para mudar o texto, edite o script e rode de novo.
  figureWidth: 1260,
  figureHeight: 1123,
} as const;

/* ------------------------------------------------------------- showreel */
export type ShowreelConfig = {
  /** "file" = mp4 hospedado · "vimeo" · "youtube" · null = ainda sem vídeo (placeholder) */
  provider: "file" | "vimeo" | "youtube" | null;
  videoUrl: string; // provider "file": /videos/showreel.mp4 ou URL
  vimeoId: string; // provider "vimeo": só o número
  youtubeId: string; // provider "youtube"
  poster: string; // imagem de capa (recomendado 1920×1080)
  previewUrl: string; // opcional: loop curto MUDO para o hover no desktop
};

export const SHOWREEL: ShowreelConfig = {
  // para depois (pedido em 2026-12-04): sem vídeo, a seção Showreel e o link do menu não aparecem.
  // Quando o showreel ficar pronto: provider "file", videoUrl "/videos/showreel.mp4" e poster.
  provider: null,
  videoUrl: "",
  vimeoId: "",
  youtubeId: "",
  poster: "",
  previewUrl: "",
};

/** há showreel para mostrar? (sem ele, a Home pula a seção e o menu tira o link) */
export const HAS_SHOWREEL =
  (SHOWREEL.provider === "file" && !!SHOWREEL.videoUrl) ||
  (SHOWREEL.provider === "vimeo" && !!SHOWREEL.vimeoId) ||
  (SHOWREEL.provider === "youtube" && !!SHOWREEL.youtubeId);

/* ------------------------------------------------- trabalhos em destaque */
export type Work = {
  title: string;
  description?: string; // 1-2 frases sobre o projeto (vazio = não aparece)
  category: string;
  year: string;
  roles: string[];
  poster: string; // capa (quadro do próprio vídeo, em public/videos)
  /** arquivo próprio do site (sem YouTube): toca ali mesmo, no player do site */
  videoUrl?: string;
  videoPreview: string; // loop curto mudo p/ hover (opcional)
  projectUrl: string; // vazio = sem link externo
  youtubeId?: string; // sem videoUrl: o clique abre o vídeo do YouTube numa tela dentro do site
  aspect?: "16:9" | "9:16"; // formato do vídeo (padrão 16:9)
};

/**
 * Grade 2x2 de documentários (pedido em 2026-12-04): os 4 vídeos são arquivos do site, versão para
 * web (1080p, abaixo de 100 MB) em public/videos. Os originais ficam no disco / no ambiente Vídeos.
 * A ordem aqui é a ordem na grade.
 */
export const FEATURED_WORKS: Work[] = [
  {
    title: "Raízes",
    category: "Documental",
    year: "2026",
    roles: ["Editor"],
    poster: "/videos/raizes-capa.webp",
    videoUrl: "/videos/raizes.mp4",
    videoPreview: "",
    projectUrl: "",
  },
  {
    title: "Yndorfinados",
    category: "Documental",
    year: "2026",
    roles: ["Editor"],
    poster: "/videos/yndorfinados-capa.webp",
    videoUrl: "/videos/yndorfinados.mp4",
    videoPreview: "",
    projectUrl: "",
  },
  {
    title: "Encerramento do Pátio",
    category: "Documental",
    year: "2025",
    roles: ["Editor"],
    poster: "/videos/patio-capa.webp",
    videoUrl: "/videos/patio.mp4",
    videoPreview: "",
    projectUrl: "https://www.youtube.com/watch?v=JRONQF6-Mlw",
  },
  {
    title: "Festival de Dança Joinville",
    category: "Documental",
    year: "2026",
    roles: ["Editor"],
    poster: "/videos/festival-danca-capa.webp",
    videoUrl: "/videos/festival-danca.mp4",
    videoPreview: "",
    projectUrl: "https://www.youtube.com/watch?v=hWx64S44OUY",
  },
];

/* ----------------------------------------------------------------- sobre */
export const SOBRE_HEADLINE = "Sobre"; // headline grande (definido pelo autor)
// texto pessoal — separe parágrafos com linha em branco
export const SOBRE_TEXT = `Mexo com editores de vídeo desde os 12 anos. Aos 14, me apaixonei de verdade pela edição dentro do YouTube, e alguns vídeos chegaram a 2 milhões de visualizações. O mais impactante foi perceber que dava para moldar a realidade de um vídeo e fazer as pessoas sentirem alguma coisa com ele.

A vida me levou para outros caminhos, mas o meu sonho me trouxe de volta. Hoje sou filmmaker e editor em Joinville e região, e é isso que eu busco em cada projeto: criar pontes entre as pessoas e fazer com que quem assiste saia um pouco diferente de como chegou.`;

/**
 * Fotos do Sobre, em mosaico: a 1ª (em pé) ocupa a coluna da esquerda inteira; as outras duas
 * ficam empilhadas à direita. Fotos minhas, sem alteração de rosto; servidas em alta qualidade.
 * O texto alternativo de cada foto (para leitores de tela) fica em content/i18n*.ts.
 */
export const ABOUT = {
  photos: [
    { src: "/branding/sobre-drone.jpg", width: 1125, height: 1500, focus: "55% 50%" },
    { src: "/branding/sobre.jpg", width: 2000, height: 1335, focus: "52% 40%" },
    { src: "/branding/sobre-loja.webp", width: 2000, height: 1335, focus: "62% 40%" },
  ],
} as const;

/**
 * Números no fim do Sobre (contam do zero quando entram na tela). value = o número que conta;
 * unit = o que vem colado depois ("M" de milhão); sempre aparece com "+" no fim.
 * O texto de cada número em EN/ES fica em content/i18n.en.ts e i18n.es.ts.
 */
export type Stat = { value: number; unit?: string; label: string };
export const STATS: Stat[] = [
  { value: 400, label: "Projetos entregues" },
  { value: 1, unit: "M", label: "Visualizações somadas" },
  { value: 3, label: "Anos filmando e editando" },
];

/* -------------------------------------------------- clientes e experiências */
export type ClientItem = {
  name: string;
  project: string; // vazio = não mostra
  year: string; // vazio = não mostra
  logo: string; // vazio = mostra o nome. Logos em public/clients/, já em branco sobre transparente
  logoWidth?: number;
  logoHeight?: number;
};

export const CLIENTS: ClientItem[] = [
  { name: "Amendonça Concretos", project: "", year: "", logo: "/clients/amendonca.webp", logoWidth: 590, logoHeight: 214 },
  { name: "Festival Parental", project: "", year: "", logo: "/clients/festival-parental.webp", logoWidth: 720, logoHeight: 225 },
  { name: "Our Team Basketball Joinville", project: "", year: "", logo: "/clients/our-team.webp", logoWidth: 164, logoHeight: 240 },
  { name: "Halsten", project: "", year: "", logo: "/clients/halsten.webp", logoWidth: 720, logoHeight: 70 },
  { name: "Maquiare", project: "", year: "", logo: "/clients/maquiare.webp", logoWidth: 474, logoHeight: 149 },
  { name: "Matilha Equilibrada", project: "", year: "", logo: "/clients/matilha-equilibrada.webp", logoWidth: 244, logoHeight: 240 },
];

/* ------------------------------------------------------ por que me escolher */
export type WhyIcon = "users" | "palette" | "eye" | "sparkle" | "chart" | "clipboard";
export type WhyItem = { kicker: string; title: string; text: string; icon: WhyIcon };

/** Tradução da seção de referência. [N] = número real que você ainda precisa preencher. */
export const WHY_ME = {
  eyebrow: "POR QUE EU",
  title: "Por que me escolher?",
  sub: "Seis motivos que elevam a sua presença.",
  items: [
    // kicker vazio = não mostra a etiqueta pequena acima do título
    { kicker: "", title: "Direção criativa do início ao fim", text: "Cada projeto passa por mim, da ideia à entrega, e conta com uma equipe de edição e design quando precisa de mais mãos.", icon: "users" },
    { kicker: "", title: "Leitor de emoções", text: "De conteúdos para redes sociais a documentários, eu sei o que você precisa dizer e sei o que quem assiste vai sentir. É assim que um vídeo não é apenas visto, mas lembrado.", icon: "eye" },
    { kicker: "", title: "Experiência imersiva", text: "Produzir comigo traz um olhar profissional e, ao mesmo tempo, muito pessoal para o seu conteúdo. Quem assiste não sente que está olhando para uma tela, e sim tendo uma conversa natural com você, frente a frente.", icon: "chart" },
    { kicker: "", title: "Identidade", text: "Eu ajudo você a encontrar a sua identidade visual própria.", icon: "palette" },
    { kicker: "", title: "Transparência", text: "Prazos, roteiros e um material de apoio para você chegar preparado na gravação. Tudo combinado antes de começar.", icon: "clipboard" },
    { kicker: "", title: "Fidelidade", text: "Pacotes mensais com desconto para quem quer conteúdo com constância.", icon: "sparkle" },
  ] satisfies WhyItem[],
};

/* --------------------------------------------------------------- FAQ */
// perguntas e respostas (aprovadas por mim). EN/ES em content/i18n.en.ts e i18n.es.ts
export const FAQ = {
  label: "PERGUNTAS FREQUENTES",
  title: "Suas dúvidas, respondidas.",
  items: [
    { q: "Quanto custa um projeto?", a: "Cada projeto tem um preço próprio. Uma edição simples dá um trabalho bem diferente de um vídeo com motion graphics complexos e muitos efeitos visuais. Me conte sobre o seu projeto no formulário e eu volto com uma proposta feita para ele." },
    { q: "Qual o prazo de entrega?", a: "Em geral, entrego em 2 a 3 dias (48 a 72 horas). Projetos mais complexos podem levar até 7 dias corridos. Se você tem uma data certa, coloque na descrição do projeto que eu te digo, antes de começar, se dá para cumprir." },
    { q: "Quantas rodadas de alteração estão incluídas?", a: "Incluo 2 rodadas para alterações importantes. Ajustes pequenos, que não geram muito retrabalho, ficam fora dessa conta. Rodadas extras são cobradas por hora, e eu passo o orçamento antes de começar. Mudanças maiores, como um conceito ou um roteiro novo, são orçadas à parte, para nada virar surpresa depois." },
    { q: "Com quais programas você edita?", a: "Edito no Premiere Pro e no After Effects, da Adobe, e faço a cor no DaVinci Resolve." },
    { q: "E se eu tiver só um vídeo, sem trabalho contínuo?", a: "Pode mandar, projeto avulso também é bem-vindo. No formulário, coloque 1 em \"Vídeos por mês\" e descreva o que você precisa." },
    { q: "Como eu envio o material gravado?", a: "Normalmente por um link do Google Drive, Dropbox ou WeTransfer, que você cola no formulário. Se os arquivos forem muito grandes ou estiverem desorganizados, a gente combina a melhor forma de enviar depois do seu contato." },
    { q: "Quais formas de pagamento você aceita?", a: "Aceito Pix, boleto e cartão de crédito, com parcelamento. A forma de pagamento e as condições ficam combinadas antes de o projeto começar." },
  ],
};

/* ------------------------------------------------- formulário-briefing (contato) */
// campos extras do formulário (sem orçamento: valores só na conversa, nunca no site)
export const BRIEF = {
  required: "Campos com * são obrigatórios",
  optional: "opcional",
  contactLabel: "Contato preferido",
  contactOptions: ["WhatsApp", "E-mail", "Instagram"],
  whatsappPlaceholder: "(47) 99999-9999",
  instagramPlaceholder: "@seuperfil",
  needLabel: "O que você precisa?",
  needHint: "escolha um",
  needOptions: ["Edição", "Captação + edição", "Pacote mensal"],
  descPlaceholder: "O que você quer fazer, para quem é e o que o vídeo precisa alcançar?",
  durationLabel: "Duração do vídeo",
  durationPlaceholder: "Ex.: 60 segundos",
  perMonthLabel: "Vídeos por mês",
  formatLabel: "Formato",
  formatHint: "pode marcar mais de um",
  formatOptions: ["Vertical 9:16", "Horizontal 16:9", "Quadrado 1:1"],
  deadlineLabel: "Prazo desejado",
  linkLabel: "Link do material",
  linkPlaceholder: "Cole um link do Drive, Dropbox ou WeTransfer",
  descLabel: "Descrição do projeto",
};

/* --------------------------------------------------------- como trabalho */
/**
 * photo (opcional): imagem em public/workflow/, ocupa o "monitor" da etapa.
 * focus (opcional): que parte da foto fica no quadro, em CSS object-position (padrão "60% 45%").
 */
export type WorkflowStep = { title: string; text: string; photo?: string; focus?: string };

/**
 * Cada item vira um clipe na timeline do "Como trabalho", na ordem.
 * Títulos = sugestão inicial (troque à vontade). text vazio = aparece [TEXTO DA ETAPA].
 */
export const WORKFLOW_DATA: WorkflowStep[] = [
  { title: "Pré-produção", text: "Tudo começa com uma conversa de 30 minutos a uma hora. A ideia é levar a sua marca para outro patamar, com cara de profissional, mas sem perder o que ela tem de seu. Nessa conversa eu conheço você e a sua marca de verdade: o que você quer alcançar, para quem você fala, qual é a sua voz e a sua imagem.", photo: "/workflow/captacao.webp" },
  { title: "Captação", text: "No dia da gravação, a gente chega com o roteiro já aprovado. Você só precisa fazer o que combinamos, e dá para gravar vários roteiros na mesma sessão. Se a câmera te trava, eu dirijo cada take com você até sair natural. Para mim, profissional de verdade é isso: sua marca num outro nível, sem parecer forçado.", photo: "/workflow/pre-producao.webp", focus: "45% 40%" },
  { title: "Edição", text: "Aqui é onde a mágica acontece. Com o material gravado do jeito que combinamos, a edição é a parte em que eu mais me entrego. Muitas ideias aparecem só na hora de montar e fazem o vídeo ganhar uma cara nova, muitas vezes melhor do que o planejado, mas sempre dentro do que a gente definiu.", photo: "/workflow/edicao.webp" },
  { title: "Cor", text: "A cor é o clima do vídeo. Tenho bastante bagagem de referências cinematográficas, então consigo criar a ambientação certa para cada projeto. Nos primeiros segundos, a sensação já está ali, antes mesmo de qualquer fala aparecer.", photo: "/workflow/cor.webp", focus: "66% 58%" },
  { title: "Som", text: "O som é um dos estímulos mais fortes de um vídeo. Trabalho com uma biblioteca profissional, usada por grandes criadores de conteúdo e grandes produtoras, e tem projeto que chega a 10 ou 15 camadas de áudio. É assim que a ambientação fica certa e quem assiste sente que está vivendo junto o que acontece no vídeo.", photo: "/workflow/som.webp", focus: "52% 50%" },
  { title: "Entrega", text: "Entrego tudo por plataforma digital, já no formato certo para cada rede. Você assiste, avalia e pede os ajustes. As rodadas de revisão variam conforme o projeto, e a gente vai ajustando até chegar na versão final que você quer.", photo: "/workflow/entrega.webp", focus: "58% 55%" },
];
