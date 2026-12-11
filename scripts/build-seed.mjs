/**
 * Gera content/*.json a partir do inventário da Fase 2 (fase-2-inventario.md §3).
 * Fonte de verdade editável: as tabelas abaixo. Rode: npm run seed
 *
 * NÃO sobrescreve capabilities.json, cases.json e site.json se já existirem
 * (esses carregam texto que você edita à mão).
 */
import { writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CONTENT = join(ROOT, "content");
mkdirSync(CONTENT, { recursive: true });

const write = (name, data, { keepIfExists = false } = {}) => {
  const path = join(CONTENT, name);
  if (keepIfExists && existsSync(path)) {
    console.log(`  keep   ${name} (já existe)`);
    return;
  }
  writeFileSync(path, JSON.stringify(data, null, 2) + "\n");
  console.log(`  write  ${name}`);
};

/* ---------- categorias ---------- */
const categories = [
  // ordem da roleta em /work (o "Todas" entra sozinho no fim). Rótulo e descrição aqui = português;
  // inglês e espanhol ficam em content/i18n.en.ts e i18n.es.ts (workPage.categories / catInfo).
  ["commercial-sales", "Comerciais", "Cobertura de eventos, ambientes comerciais e serviços acontecendo de verdade, gravados no local. Sem narração: só captação, storytelling e edição."],
  ["brand-institutional", "Marca / Institucional", "Vídeos com roteiro sobre o serviço que você oferece e o problema que ele resolve. Aqui o roteiro é para explicar, não necessariamente para contar uma história."],
  ["social-films", "Histórias de vida", "A sua história, ou um momento especial que você quer compartilhar. Eu gravo esse momento e construo a narrativa em cima dele."],
  ["interviews", "Entrevistas", "Um jeito simples de gravar entrevistas longas, sobre qualquer assunto. Os vídeos promocionais feitos a partir delas também entram aqui."],
  ["real-estate-architecture", "Imobiliário", "Para corretores, imobiliárias e construtoras. O imóvel aparece com espaço, luz e acabamento no ritmo certo, para quem assiste já se imaginar ali dentro."],
  ["reels-virais", "Reels virais", "Vídeos curtos, em pé ou deitados, quase sempre com alguém falando para a câmera. Roteiro escrito para prender, cenas que mudam o tempo todo e efeitos sonoros, pensados para viralizar."],
  // Documentários (2026-12-11): deitados, mesmo palco horizontal da VSL (texto meu, 2026-12-11)
  ["documentarios", "Documentários", "Histórias reais contadas com tempo: estudo e acompanho as pessoas, o lugar e o que acontece ali, e monto o filme para quem assiste se enturmar com a experiência."],
  // VSL: os vídeos deitados (16:9); na roleta o palco vira horizontal (texto aprovado em 2026-12-11)
  ["vsl", "VSL", "Vídeos de vendas: um roteiro que prende do primeiro segundo até a oferta, com a edição puxando o ritmo para quem assiste chegar no fim pronto para comprar."],
  ["automotive", "Automotivo", "Para quem trabalha com carros. O vídeo mostra o cuidado com o carro e o resultado final, e deixa à vista o valor que existe no serviço."],
  // fora da roleta (o vídeo dela só aparece em "Todas")
  ["special-projects", "Projetos especiais", "Fora das caixas acima: curso, experimental, autoral.", false],
].map(([id, label, description, visible = true], i) => ({ id, label, description, order: i + 1, visible }));

/* ---------- clientes ---------- */
const clients = [
  ["gabi-silva", "Gabi Silva"],
  ["guilherme-matilha", "Guilherme Matilha"],
  ["tabua-cronologica", "Tábua Cronológica da Bíblia"],
  ["amanda-linz", "Amanda Linz"],
  ["the-office-imoveis", "The Office Imóveis"],
  ["giconduta", "GiConduta"],
  ["domma", "Domma"],
  ["amendonca-concretos", "Amendonça Concretos"],
  ["agon-sports-world", "Agon Sports World"],
  ["base-academia", "Base Academia"],
  ["dra-juliana", "Dra. Juliana"],
  ["gps-viagem", "GPS Viagem"],
  ["maquiare", "Maquiare"],
  ["matilha-equilibrada", "Matilha Equilibrada"],
  ["credigil", "Credígil"],
  ["festival-parental", "Festival Parental"],
].map(([id, name], i) => ({
  id,
  name,
  logo: null,
  context: null, // "1 linha de autoridade" — pendente
  featured: false,
  order: i + 1,
}));

/* ---------- projetos ---------- */
const projects = [
  ["gm-agitacao-reels", "guilherme-matilha", "Agitação Reels"],
  ["gabi-reels", "gabi-silva", "Reels — Gabi Silva"],
  ["tabua-reels", "tabua-cronologica", "Reel Elaborado — Tábua Cronológica"],
  ["amanda-entrevistas", "amanda-linz", "Entrevistas — Amanda Linz"],
  ["tof-imobiliario", "the-office-imoveis", "Imobiliário — The Office Imóveis"],
  ["giconduta-imobiliario", "giconduta", "Imobiliário — GiConduta"],
  ["imobiliario-avulsos", null, "Imobiliário — avulsos (cliente a definir)"],
  ["domma-reels", "domma", "Branding — Domma"],
  ["amendonca-institucional", "amendonca-concretos", "Institucional — Amendonça"],
  ["amendonca-reel-comercial", "amendonca-concretos", "Reel Comercial — Amendonça"],
  ["automotivo", null, "Automotivo — avulsos"],
  ["agon-reels", "agon-sports-world", "Reels — Agon Sports World"],
].map(([id, clientId, name], i) => ({
  id,
  clientId,
  name,
  year: null,
  isCase: false,
  caseSlug: null,
  order: i + 1,
}));

/* ---------- vídeos ----------
 * [num, youtubeId, title, durSec, clientId|null, category, projectId|null, roleKey]
 * roleKey: "e" = ["edição"]  ·  "de" = ["direção","edição"]
 * tier "portfolio" e status "published" em todos, exceto IA (archive/hidden).
 */
const R = { e: ["edição"], de: ["direção", "edição"], gde: ["gravação", "direção", "edição"] };
const rows = [
  [1, "kGig_W2sPYw", "Edição - Sol de Inverno v2 (Gabi Silva)", 63, "gabi-silva", "social-films", "gabi-reels", "e"],
  [2, "Bda1f9YJ1A4", "Edição - Sol de Inverno (Gabi Silva)", 72, "gabi-silva", "social-films", "gabi-reels", "e"],
  [3, "FfmcFHqCHWI", "Edição - Revelação (Gabi Silva)", 62, "gabi-silva", "social-films", "gabi-reels", "e"],
  [4, "FxL0IlbTR08", "Edição - DeuCookie! (Gabi Silva)", 25, "gabi-silva", "commercial-sales", "gabi-reels", "e"],
  [5, "0CimA0hjBn8", "Edição - Edamami (Gabi Silva)", 60, "gabi-silva", "commercial-sales", "gabi-reels", "e"],
  [6, "2XYcwD68WMk", "Reel Simples - Gabi, Lambari Promo", 33, "gabi-silva", "brand-institutional", "gabi-reels", "e"],
  [7, "JRONQF6-Mlw", "Encerramento do Pátio", 188, "gabi-silva", "documentarios", null, "e"],
  [8, "Yz2bun3uItk", "Edição - Lambari Bar (Gabi Silva)", 135, "gabi-silva", "brand-institutional", "gabi-reels", "e"],
  // [9, "Tzgx0OJyYv0", "Edição - Ano Novo 2026 (Gabi Silva)", ...] — removido do site a pedido (2026-12-04)

  [10, "Vl_NwqHcIoM", "Edição - Guilherme Matilha (Agitação Reels 04)", 0, "guilherme-matilha", "reels-virais", "gm-agitacao-reels", "e"],
  [11, "8YtCu80kCHc", "Edição - Guilherme Matilha (Potinho Reels 01)", 0, "guilherme-matilha", "reels-virais", "gm-agitacao-reels", "e"],
  [12, "jVQWTvj-Upk", "Edição - Guilherme Matilha (Pitbull Reels 03)", 0, "guilherme-matilha", "reels-virais", "gm-agitacao-reels", "e"],
  [13, "hjTAhYNV8ZE", "Edição - Guilherme Matilha (Oportunista Reels 02)", 0, "guilherme-matilha", "reels-virais", "gm-agitacao-reels", "e"],

  [14, "t-RBJg0dyN0", "Reel Elaborado - Tábua Cronológica da Bíblia v1", 40, "tabua-cronologica", "reels-virais", "tabua-reels", "de"],
  [15, "0A6YwPXvsZc", "Reel Elaborado - Tábua Cronológica da Bíblia v2", 50, "tabua-cronologica", "reels-virais", "tabua-reels", "de"],
  [16, "Kd1GG35nTC0", "Reel Elaborado - Tábua Cronológica da Bíblia v3", 83, "tabua-cronologica", "reels-virais", "tabua-reels", "de"],
  [17, "kZIfb1hjWQA", "Reel Elaborado - Tábua Cronológica da Bíblia v4", 50, "tabua-cronologica", "reels-virais", "tabua-reels", "de"],
  [18, "8xNfiIyig40", "Reel Elaborado - Tábua Cronológica da Bíblia v5", 62, "tabua-cronologica", "reels-virais", "tabua-reels", "de"],
  [19, "2spEHFspti8", "Reel Elaborado - Tábua Cronológica da Bíblia v6", 53, "tabua-cronologica", "reels-virais", "tabua-reels", "de"],
  [20, "kRGNs4_Kezc", "Reel Elaborado - Tábua Cronológica da Bíblia (HOOK SÉRIE)", 53, "tabua-cronologica", "reels-virais", "tabua-reels", "de"],
  [21, "lwqUkS91BHA", "Reel Elaborado - Tábua Cronológica da Bíblia (Hook Igão v2)", 59, "tabua-cronologica", "reels-virais", "tabua-reels", "de"],
  [22, "HvcC91MC-2M", "Tábua Cronológica - Histórias Marcantes v2", 47, "tabua-cronologica", "reels-virais", "tabua-reels", "de"],

  [23, "tXu3kfJEH-I", "Entrevista - Dia dos Namorados 01", 160, "amanda-linz", "interviews", "amanda-entrevistas", "de"],
  [24, "quZub2CGNPU", "Entrevista - Dia dos Namorados 02", 165, "amanda-linz", "interviews", "amanda-entrevistas", "de"],
  [25, "jIOjk-9351Y", "Entrevista - Amanda Linz ft Sussurra pt1", 21, "amanda-linz", "interviews", "amanda-entrevistas", "de"],
  [26, "0Z660l6NO90", "Entrevista - Matilha Equilibrada (Shark Tank)", 103, "matilha-equilibrada", "brand-institutional", null, "de"],
  [27, "MFzyQa2lD90", "Entrevista - Video Edgar Baldasso", 247, "agon-sports-world", "interviews", null, "de"],
  [28, "BL7nZMLfBCA", "Reel Simples - Amanda Promo Entrevista", 53, "amanda-linz", "interviews", "amanda-entrevistas", "de"],

  [29, "M77N0fBci68", "Projeto Imobiliário - The Hill (The Office Imóveis)", 44, "the-office-imoveis", "real-estate-architecture", "tof-imobiliario", "de"],
  [30, "2v87Nf_rEzc", "Projeto Imobiliário - Casa Condomínio Arvoredo (The Office Imóveis)", 52, "the-office-imoveis", "real-estate-architecture", "tof-imobiliario", "de"],
  [31, "3PqBB7WFf0o", "Projeto Imobiliário - Terreno Bairro Glória (GiConduta)", 52, "giconduta", "real-estate-architecture", "giconduta-imobiliario", "de"],
  [32, "YfZO4df9BtI", "Projeto Imobiliário - FG114", 53, null, "real-estate-architecture", "imobiliario-avulsos", "de"],
  [33, "vbsh1NnVQ4Q", "Projeto Imobiliário - Estrada Dona Franncisca v3", 51, null, "real-estate-architecture", "imobiliario-avulsos", "de"],
  [34, "MAi8E_p6hDI", "Projeto Imobiliário - Casa Villa Firenzi", 61, null, "real-estate-architecture", "imobiliario-avulsos", "de"],
  [35, "qtoInBog6v8", "Projeto Imobiliário - Cobertura Jacob Gold v3", 61, null, "real-estate-architecture", "imobiliario-avulsos", "de"],
  [36, "aICVLJiWwEo", "Projeto Imobiliário - Terreno Márcio v4", 61, null, "real-estate-architecture", "imobiliario-avulsos", "de"],
  [37, "fBEexqvMJ94", "Projeto Imobiliário - Casa no Quinte Essence v3", 50, null, "real-estate-architecture", "imobiliario-avulsos", "de"],
  [38, "30q_j5ICL6w", "Projeto Imobiliário - Chácara Saud v1", 56, null, "real-estate-architecture", "imobiliario-avulsos", "de"],
  [39, "VZqYX9FauCg", "Projeto Imobiliário - Chácara Arroz Vila Nova", 42, null, "real-estate-architecture", "imobiliario-avulsos", "de"],
  [40, "W_cXQ2PKJHI", "Projeto Imobiliário - Sítio Araquari v5", 36, null, "real-estate-architecture", "imobiliario-avulsos", "de"],

  [41, "naqtVtqChh8", "Projeto Simples - DOMMA Day 01", 65, "domma", "commercial-sales", "domma-reels", "de"],
  [42, "KNtDuY30XEY", "Projeto Simples - Domma Day 02", 54, "domma", "commercial-sales", "domma-reels", "de"],
  [43, "43QolJyQS4w", "Projeto Simples - DOMMA Dia Das Mães", 48, "domma", "commercial-sales", "domma-reels", "de"],
  [44, "5-YtmQJstUs", "Projeto Simples - DOMMA Viral 01", 14, "domma", "commercial-sales", "domma-reels", "de"],

  [45, "pqYYLVO8CqA", "Projeto Simples - Amendonça Natal v1", 41, "amendonca-concretos", "brand-institutional", "amendonca-institucional", "de"],
  [46, "lF_hKL6_Vc0", "Projeto Simples - Obra D&T v2 (Amendonça)", 48, "amendonca-concretos", "brand-institutional", "amendonca-institucional", "de"],
  [47, "W-19s4dyCqY", "Projeto Simples - Apresentação Argamassa (Amendonça)", 67, "amendonca-concretos", "brand-institutional", "amendonca-institucional", "de"],
  [48, "KyHUregzJ7c", "Reel Simples - Amendonça Concretos Viral v1", 56, "amendonca-concretos", "brand-institutional", "amendonca-institucional", "de"],
  [49, "nmMePfuJ-_o", "Reel Comercial - Amendonça Produção 01", 60, "amendonca-concretos", "brand-institutional", "amendonca-reel-comercial", "de"],
  [50, "amZYkY7CPBo", "Reel Comercial - Apresentação Argamassa", 44, "amendonca-concretos", "brand-institutional", "amendonca-reel-comercial", "de"],
  [51, "bIRiSXiphr0", "Reel Elaborado - Amendonça Argamassa Estabilizada v1", 47, "amendonca-concretos", "brand-institutional", "amendonca-reel-comercial", "de"],

  [52, "m5Kau1pubeU", "Reel Automotivo - Rover Sport PPF", 56, null, "automotive", "automotivo", "de"],
  [53, "jp4Qvhat6FY", "Reel Automotivo - PPF Carrera 911", 50, null, "automotive", "automotivo", "de"],
  [54, "29pQw_bGyM4", "Reel Automotivo - 911", 46, null, "automotive", "automotivo", "de"],

  [55, "6-kz4sncEdM", "Reel Simples - Agon Sport World (Edgar Belasco)", 62, "agon-sports-world", "brand-institutional", "agon-reels", "de"],
  [56, "9UZhlLdmZj0", "Reel Simples - Agon Sports World v1 (Coach Edgar)", 62, "agon-sports-world", "commercial-sales", "agon-reels", "de"],

  [57, "LVEKgRyPY_Y", "Projeto Simples - Treino v1", 49, "base-academia", "commercial-sales", null, "de"],
  [58, "Fcl4AVosEeE", "Reel Corporativo - Dra. Juliana v1", 36, "dra-juliana", "brand-institutional", null, "de"],
  [59, "7FmQKM3grIU", "VSL - GPS Viagem (LEAD)", 161, "gps-viagem", "vsl", null, "gde"],
  [60, "6VOL09C9pzQ", "Curso - Maquiare (Introdução aos Módulos)", 17, "maquiare", "special-projects", null, "de"],

  [61, "WnjdnNbnExs", "Reel IA - Credígil v1", 48, "credigil", "commercial-sales", null, "de"],
  [62, "iLAP0jr_0OQ", "Reel IA - Credígil v2", 37, "credigil", "commercial-sales", null, "de"],
  [63, "-jInY3EH8xs", "Reel IA - Credígil v3", 48, "credigil", "commercial-sales", null, "de"],

  // VSL (horizontais, 16:9) — funções confirmadas em 2026-12-11
  [64, "T9l7ntkyEI8", "VSL - Matilha Equilibrada", 345, "matilha-equilibrada", "vsl", null, "de"],
  [65, "IlaINvBlArg", "VSL - Festival Parental", 300, "festival-parental", "vsl", null, "gde"],

  // Documentários (horizontais). Tocam o arquivo do próprio site (o mesmo da grade da Home);
  // Raízes e Yndorfinados ainda não estão no YouTube (id vazio = sem botão "Abrir no YouTube")
  [66, "", "Raízes", 196, null, "documentarios", null, "e"],
  [67, "", "Yndorfinados", 217, null, "documentarios", null, "e"],
  [68, "hWx64S44OUY", "Festival de Dança Joinville", 115, null, "documentarios", null, "e"],
];

const AI_HIDDEN = new Set([61, 62, 63]);
/** o mesmo vídeo subido duas vezes no YouTube: fica escondido, vale o outro (2026-12-11: 56 = cópia do 55) */
const DUPLICATES = new Set([56]);
/**
 * Reels virais (2026-12-11): Guima e Tábua Cronológica misturados, em vez de um cliente inteiro e
 * depois o outro. Ordem fixa (a mesma para todo mundo): número da linha, na sequência em que aparecem.
 * Depois eu escolho quais ficam e quais saem.
 */
const REELS_MIX = [14, 11, 18, 20, 13, 15, 21, 10, 16, 22, 12, 19, 17];
const reelsOrder = new Map(REELS_MIX.map((num, i) => [num, 10 + i]));
/** vídeos deitados (16:9): só aparecem na aba VSL */
const HORIZONTAL = new Set([59, 64, 65, 66, 67, 7, 68]);
/** documentários tocam o arquivo do site (public/videos), com a capa feita do próprio vídeo */
const FILES = {
  66: "raizes",
  67: "yndorfinados",
  7: "patio",
  68: "festival-danca",
};
/** ordem dos documentários = a mesma da grade da Home */
const DOCS_ORDER = new Map([[66, 66], [67, 67], [7, 68], [68, 69]]);

const videos = rows.map(([num, yt, title, dur, clientId, category, projectId, roleKey]) => {
  const hidden = AI_HIDDEN.has(num) || DUPLICATES.has(num);
  return {
    id: "v" + String(num).padStart(2, "0"),
    youtubeId: yt,
    url: yt ? `https://www.youtube.com/watch?v=${yt}` : "",
    file: FILES[num] ? `/videos/${FILES[num]}.mp4` : null,
    title,
    description: "",
    poster: FILES[num] ? `/videos/${FILES[num]}-capa.webp` : null, // poster vertical próprio — pendente
    thumbnail: yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : `/videos/${FILES[num]}-capa.webp`,
    clientId,
    projectId,
    category,
    format: HORIZONTAL.has(num) ? "16:9" : "9:16",
    durationSec: dur, // 0 = desconhecido
    tags: [],
    role: R[roleKey],
    tier: hidden ? "archive" : "portfolio", // "selected" = curadoria posterior
    grade: null, // A/B/C — curadoria posterior, nunca público
    featured: false,
    order: reelsOrder.get(num) ?? DOCS_ORDER.get(num) ?? num,
    status: hidden ? "hidden" : "published",
  };
});

/* ---------- capabilities / cases / site (não sobrescreve) ---------- */
const capabilities = [
  { id: "direcao", label: "Direção", intent: "Da ideia ao corte: roteiro, decupagem e a decisão do que fica em cena.", exampleVideoId: null, exampleImage: null, order: 1, pricingRef: null },
  { id: "social-films", label: "Social Films", intent: "Peças verticais pensadas para reter — gancho, ritmo e final que converte.", exampleVideoId: null, exampleImage: null, order: 2, pricingRef: null },
  { id: "edicao-ritmo", label: "Edição & Ritmo", intent: "Montagem, som e cor. O corte que segura a atenção do primeiro frame ao CTA.", exampleVideoId: null, exampleImage: null, order: 3, pricingRef: null },
  { id: "imobiliario", label: "Projetos Imobiliários", intent: "Imóvel e empreendimento com linguagem de cinema — o espaço vira desejo.", exampleVideoId: null, exampleImage: null, order: 4, pricingRef: null },
];

const site = {
  name: "BIRO.MOV",
  wordmark: { light: "BIRO", accent: ".MOV" },
  descriptor: "FILMMAKER & EDIÇÃO",
  slogan: "CONTEÚDO VISUAL COM RITMO E DIREÇÃO",
  footerTag: "AUDIOVISUAL · EDIÇÃO · DIREÇÃO · STORYTELLING",
  hero: {
    headline: "Conteúdo visual com ritmo e direção.",
    sub: "", // [linha de posicionamento / conversão — pendente]
    ctaLabel: "Começar um projeto",
    media: "/branding/hero.jpg",
  },
  process: [
    { step: "01", title: "Direção & roteiro", deliverable: "Conceito, referência visual e roteiro aprovado." },
    { step: "02", title: "Captação", deliverable: "Diária de filmagem com direção em set e material bruto organizado." },
    { step: "03", title: "Edição & ritmo", deliverable: "1º corte para revisão, mais 2 rodadas de ajuste, som e cor." },
    { step: "04", title: "Entrega", deliverable: "Masters em 9:16 e 16:9, versões de corte e arquivos para tráfego." },
  ],
  about: { text: "", photo: "/branding/hero.jpg" }, // texto 1ª pessoa — pendente
  contact: { whatsapp: "(47) 99207-4245", instagram: "@biro.mov", email: "gconduta.araujo@gmail.com", availabilityNote: "" },
  flags: { pricingEnabled: false },
};

console.log("seed →");
write("categories.json", categories);
write("clients.json", clients);
write("projects.json", projects);
write("videos.json", videos);
write("capabilities.json", capabilities, { keepIfExists: true });
write("cases.json", [], { keepIfExists: true });
write("site.json", site, { keepIfExists: true });
console.log(`ok — ${videos.length} vídeos, ${clients.length} clientes, ${projects.length} projetos, ${categories.length} categorias`);
