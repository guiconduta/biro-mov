# CLAUDE.md — Portfólio BIRO.MOV

Contexto permanente do projeto. Leia antes de qualquer tarefa.
Se uma decisão aqui conflitar com um pedido meu, **avise antes de codar**.

Este projeto faz parte do ambiente BIRO.MOV (regras gerais da marca em `..\CLAUDE.md`).
Não tem nada a ver com o Earshot nem com outros ambientes; regras de lá não valem aqui.

---

## 1. O que é

Site de portfólio audiovisual da marca **BIRO.MOV** (filmmaker e editor). Proposta:
direção cinematográfica que converte. Canal de origem dos vídeos: `youtube.com/@otiobiro`.

- **No ar:** https://biro-mov.vercel.app (Vercel, projeto `biro-mov`)
- **Repo:** `github.com/guiconduta/biro-mov`
- **Status:** é **protótipo**. Construir → eu analiso → reajusto o design → só então o
  link vai pra bio. Sem pressa nos textos pendentes.

## 2. Documentos do projeto

| Arquivo | Papel |
|---|---|
| `portfolio-biro-etapa1.md` | briefing estratégico — **fonte de verdade** |
| `PLAN.md` | roteiro por fases (aprovado em 2026-08-27) |
| `fase-1-arquitetura-informacao.md` | entrega da Fase 1 (IA, sitemap) |
| `fase-2-inventario.md` | inventário mestre dos vídeos (§3, V01–V63) e taxonomia |
| `design-foundation.md` | sistema visual do v4 (paleta, tipografia, hero, círculo de blur) |
| `README.md` | como rodar, scripts e deploy |

## 3. Regras não-negociáveis

1. **Nunca inventar copy.** Só entra no site texto que eu aprovei. Texto pendente fica
   marcado (`[colchetes]`, `[TEXTO DA ETAPA]`, "a confirmar").
2. **Mostrar print antes de publicar** qualquer mudança visual grande.
3. **Push pra `main` = publicar.** A Vercel redeploya a cada push. Nunca dar push sem eu
   pedir.
4. **Sem CMS.** Todo conteúdo é editado no repositório, via Claude Code.
5. **Sem bibliotecas novas** sem me perguntar. Animações são próprias
   (`components/ui/Reveal.tsx`, `Magnetic.tsx`).
6. **Fonte American Captain:** licença grátis só pra uso pessoal e proíbe distribuir o
   arquivo. Nunca commitar nem servir o `.ttf`. O hero usa os contornos já convertidos em
   SVG (`scripts/build-brandmark.mjs` → `components/site/brandmark.generated.ts`).
   Recomendado comprar licença comercial (thefontry.com) antes de lançar.
   O arquivo fica no meu disco, fora do repo: `E:\Biro.mov\Edit Tools\Fonts\American Captain.ttf`
   (para regenerar: `node scripts/build-brandmark.mjs "<esse caminho>"`).

## 4. Stack e estrutura

Next.js 15 (App Router, TypeScript, Tailwind 4), `zod` pra validar o catálogo,
`@vercel/analytics` (contador de visitas sem cookies, em `app/layout.tsx`; aprovado em 2026-10-28).

- `app/` — rotas: `/` (Home), `/work`, `/cases`, `/cases/[slug]`, `/pricing` (escondida
  enquanto `pricingEnabled=false`, `noindex`), `robots.ts`, `sitemap.ts`, `not-found.tsx`.
- `components/site/` — seções da Home. `components/work/WorkStage.tsx` — palco 3D do
  `/work`. `components/ui/` — Reveal, Magnetic, HeroParallax, ScrollTimecode.
  `components/LiteYouTube.tsx` — player leve (capa primeiro, iframe só no play,
  `youtube-nocookie`). Isola o player caso um dia migre pra Cloudflare Stream.
- `content/home.config.ts` — conteúdo editável da Home v4 (showreel, trabalhos, Sobre,
  clientes, etapas do Como trabalho). É o **português**.
- **Idiomas (PT / EN / ES):** português na raiz (`/`, `/work`), inglês em `/en`, espanhol em
  `/es`. Textos em inglês e espanhol: `content/i18n.en.ts` e `content/i18n.es.ts` (mesma forma
  do português em `content/i18n.ts`; mudou um texto em PT, mude nos três). Fotos, links e ícones
  vêm só do `home.config.ts`. Toda tradução passa pela minha revisão antes de ir ao ar.
  `middleware.ts` escolhe o idioma na primeira visita pelo país (Brasil/Portugal → PT, países
  de língua espanhola → ES, resto → EN); o botão PT/EN/ES do menu grava a escolha num cookie
  (`biro-lang`) que vence o país. Links diretos `/en` e `/es` e robôs (Google, prévia do
  WhatsApp) nunca são desviados. O descritor do hero é gerado nos três idiomas pelo
  `scripts/build-brandmark.mjs`.
- `scripts/build-seed.mjs` — **fonte de verdade** de vídeos/clientes/projetos. Editar as
  tabelas ali e rodar `npm run seed` (gera `content/*.json`).
- `lib/catalog.ts` — leitura tipada; remove `grade`/`status` do que vai ao público.
- `lib/config.ts` — `SITE_URL` (env `NEXT_PUBLIC_SITE_URL` > domínio de produção da
  Vercel). Domínio próprio = configurar na Vercel, zero código.
- `vercel.json` fixa o preset `nextjs` (sem ele o deploy dava 404 em tudo).

Comandos: `npm run dev` (porta 3000, `.claude/launch.json`), `npm run build`,
`npm run seed`, `npm run validate:catalog`, `npm run typecheck`.

## 5. Publicação (deploy)

Fluxo usado até hoje:

1. Trabalhar na branch `redesign/v4`.
2. `git push origin redesign/v4` → gera uma **prévia** na Vercel (protegida por login).
   Não mexe no site no ar.
3. `git push origin redesign/v4:main` → **publica em produção** (biro-mov.vercel.app).
   Só com pedido explícito (regra 3).
4. Depois do push, conferir o deploy pela API de deployments do GitHub:
   `https://api.github.com/repos/guiconduta/biro-mov/deployments?sha=<SHA>` e depois
   `/deployments/<id>/statuses`, olhando `state` (tem que chegar em `success`) e
   `environment_url`.

## 6. Estado atual do design (v4)

O v4 substituiu todas as versões anteriores (v2 circular, v3.1 estilo gabrielside,
polimento Nguyan). Peças antigas são recuperáveis pelo git, não reintroduzir sem pedido.

- Phthalo Green como luz, fundo `#030807`. Fonte única **Onest**, via `next/font/google` em
  `app/layout.tsx` (a Archivo saiu em 2026-11-11: pesava 88 KB para seis números).
- **Movimento (revisão de 2026-11-11, aprovada por mim):** a puxada de foco (desfoque) fica
  **só na abertura do hero**. No resto do site as entradas são por movimento, sem desfoque,
  porque desfocar área grande a cada quadro deixava o site travado. O `Reveal` tem modos:
  `rise` (sobe), `mask` (título sobe de dentro da máscara), `wipe` (imagem descoberta de
  baixo para cima), `words` (palavra por palavra), `list` (itens deslizam). Não voltar a
  usar `filter: blur` em entradas nem `backdrop-filter` em áreas grandes sobre fundo liso.
- Um grão de película só, na página inteira (`.grain` em `app/page.tsx`).
- Hero em camadas: "BIRO" atrás do retrato recortado (`public/branding/biro-cutout.webp`).
  Desktop com letras espaçadas; no celular, BIRO junto. Alinhar texto medindo a tinta pixel
  a pixel — a caixa do canvas erra em algumas fontes.
- Descritor do hero em **pares** (aprovado em 2026-11-11): "DIREÇÃO · PRODUÇÃO" sob o B e
  "AUDIO · VISUAL" sob o O, cada par justificado na largura da letra (no celular, cada par
  em duas linhas). Os pares nascem juntos e se abrem no zoom-out, quando o retrato entra —
  o mesmo gesto do nome, que se abre em volta do rosto. O texto dos pares fica no script.
- Ordem da Home: Hero → Showreel → Trabalhos → Sobre → Clientes → Como trabalho →
  Por que me escolher → FAQ → Contato.
- Showreel: **para depois** (meu showreel ainda não está montado). Com `SHOWREEL.provider: null`
  a seção e o link "Show reel" do menu somem sozinhos (`HAS_SHOWREEL`); o "Role para explorar"
  do hero leva aos Trabalhos. O "Olá 2026" saiu do site inteiro (comentado em
  `scripts/build-seed.mjs`).
- Trabalhos = **grade 2x2 de documentários** (`FEATURED_WORKS`, desde 2026-12-04): Raízes,
  Yndorfinados, Encerramento do Pátio e Festival de Dança. Cada quadro tem capa, o play do site
  e ficha (categoria, ano, função); 1 coluna no celular; só um vídeo toca por vez. Os vídeos são
  **arquivos do site, sem YouTube**, em `public/videos/` (versão para web: 1080p H.264, sempre
  **abaixo de 100 MB**, o limite do GitHub; capas `*-capa.webp` = quadros do próprio vídeo).
  Comprimir um vídeo por vez (o PC esquenta). Originais: Raízes no ambiente Vídeos, os outros em
  `Desktop\Exportado Final` e `E:\Biro.mov\PORTIFÓLIO`. Descrição vazia não aparece.
- "Como trabalho" = timeline de editor com 6 etapas. **Rolagem guiada só na primeira descida**
  (2026-12-10, pedido meu): a seção prende na tela e a rolagem passa por todas as etapas (todo
  mundo vê as 6, no celular também); quando chega na última, ela encolhe para uma tela de altura
  sem pular nada e vira **manual** (clipes, setas ‹ ›, teclado, arrastar no celular). Subir de
  volta não prende mais. Vale uma vez por aba (`sessionStorage`); quem pula a seção por um link
  já cai no manual, e quem pede "reduzir movimento" também. O "monitor" mostra a foto da etapa em tela cheia
  (`photo` e `focus` em `WORKFLOW_DATA`, arquivos em `public/workflow/`), com o texto como
  legenda. Timecode fixo no pé da tela (some no hero e quando o Como trabalho cruza o meio
  da tela).
- **Seções sem linha divisória** entre elas e com espaçamento um pouco mais curto (pedido meu,
  2026-12-04: "um pouco mais compacto, não tanto"). Não voltar com `border-top` nas seções.
- Sobre: dois parágrafos (1º trocado em 2026-12-04, textos meus) + **mosaico de 3 fotos**
  (`ABOUT.photos` em `home.config.ts`): drone em pé ocupando a coluna da esquerda, câmera P&B
  e loja à direita; no celular as fotos vêm antes do texto. Fotos em `public/branding/`
  (`sobre-drone.jpg`, `sobre.jpg`, `sobre-loja.webp`), qualidade 90. A `sobre.jpg` (P&B) é um
  arquivo pequeno: para ficar HD de verdade, preciso mandar o original. O bloco "Criação / Direção / Edição" com rack focus foi
  removido a meu pedido. No fim do Sobre, três números (`STATS` em `home.config.ts`: 400+
  projetos, 1M+ visualizações, 3+ anos) que contam do zero quando entram na tela. O 1M é uma
  **contagem de verdade** (1, 2 … 999, 1K … 999K, 1M), sem rolagem nem troca de camada no meio.
- FAQ (`FAQ` em `home.config.ts`): 7 perguntas com as minhas respostas (passadas pelo
  /humanizer), lista que abre ao clicar (`<details>`, sem JavaScript). Em EN/ES o FAQ 7 cita
  PayPal para clientes de fora. Estrutura inspirada em aslaniedits.vercel.app, textos meus.
- "Por que me escolher": 6 cartões com os textos finais (2026-11-20), **todos visíveis** (o "clique
  para descobrir" foi removido a meu pedido); `kicker` vazio esconde a etiqueta pequena.
- Contato: de fundo, o **anjo com o arco** (`public/branding/anjo-contato.webp`, arte "anjo do fechamento"
  da pasta de branding; 2026-12-10): a flechada simboliza o primeiro passo e mira a chamada. Fica no
  topo da seção, some num degradê para baixo; o cartão do formulário é quase fechado para o anjo passar
  atrás só como sombra. Fotos das etapas (2026-12-10): Pré-produção e Captação trocadas entre si,
  Cor = rodas de cor, Som = timeline com trilhas, Entrega = ícone do Drive.
- Contato em duas colunas (chamada + contatos diretos | formulário); a chamada "Pronto para
  conquistar o seu espaço no mundo?" e o texto embaixo dela **não mudam** (identidade). O
  formulário é um **briefing** (`BRIEF` em `home.config.ts`): Nome*, E-mail*, Contato
  preferido* (WhatsApp/E-mail/Instagram + número ou @), O que você precisa* (PT: Edição,
  Captação + edição, Pacote mensal; EN/ES sem captação, porque para fora é só remoto), Tipo de
  projeto, Descrição*, Duração*, Vídeos por mês*, Formato (9:16/16:9/1:1), Prazo, Link do
  material. **Sem orçamento nem valores no site** (pedido meu): preço só na conversa.
  Envia por WhatsApp com a mensagem já organizada; em inglês e espanhol há também enviar por
  e-mail.
- `/work` = palco 3D de cartões 9:16 flutuando, só vídeos verticais, **com uma exceção: a aba VSL**
  (2026-12-11, pedido meu): os vídeos deitados (16:9, `HORIZONTAL` em `build-seed.mjs`) só aparecem
  nela, e o palco vira horizontal (`data-shape="wide"`). "Todas" continua só com os em pé. VSL hoje:
  GPS Viagem (LEAD), Matilha Equilibrada e Festival Parental. Mesmo esquema na aba **Documentários**
  (2026-12-11): Raízes, Yndorfinados, Encerramento do Pátio e Festival de Dança, que tocam o
  **arquivo do próprio site** (`file` no catálogo = os mp4 de `public/videos/` da grade da Home, com a
  capa de lá). Raízes e Yndorfinados ainda não estão no YouTube (`youtubeId` vazio = sem "Abrir no
  YouTube"); quando eu subir, é só pôr o id na linha deles em `build-seed.mjs`.
  No topo, **roleta de categorias** (2026-12-04, pedido meu): título da vez grande no centro, os
  vizinhos menores girando para os lados (setas, clique, arrastar), e embaixo uma explicação de até
  duas linhas do que é aquele tipo de vídeo. Ordem: Comerciais, Marca / Institucional, Histórias de
  vida, Entrevistas, Imobiliário, Reels virais, Documentários, VSL, Automotivo e **Todas por último**; a página abre em
  Comerciais. Ordem, nomes e explicações em português ficam em `scripts/build-seed.mjs` (gera
  `content/categories.json`); inglês e espanhol em `workPage.categories`/`catInfo` de
  `i18n.en.ts`/`i18n.es.ts`. Categoria sem vídeo não aparece na roleta. Reels virais = os reels do Guima
  (cadastrado como cliente "Guilherme Matilha") e os da Tábua Cronológica (desde 2026-12-11),
  **misturados** numa ordem fixa (`REELS_MIX` em `build-seed.mjs`), não um cliente atrás do outro;
  "Projetos especiais" saiu da roleta e o vídeo dela só aparece em Todas. A separação dos vídeos
  por categoria é minha, feita à mão. Capas do YouTube `oar2.jpg` com fallback maxres/sd/hq.
- Clientes: logos brancos em `public/clients/`, marquee que não pausa no hover.
- Contatos: WhatsApp, e-mail e YouTube (sem Vimeo).
- Opções selecionáveis (navegação, redes, telefone, chips, links de CTA) usam o
  "círculo de blur": pílula de vidro fosco (`backdrop-filter`, borda 1px clara, brilho
  interno). É uma regra única no fim de `app/globals.css` — elemento novo clicável entra
  na lista de seletores dela, não ganha estilo próprio.
- Acessibilidade mantida: `:focus-visible`, skip link, reduced-motion, modal com focus trap.

Testados e **removidos a meu pedido** (não trazer de volta): scrub de quadros nos cards,
botão de som / qualquer áudio no site.

## 7. Pendências

- **Minhas (conteúdo):** descrições dos trabalhos, escolha dos trabalhos e de quais
  vídeos entram no `/work`, títulos "a confirmar",
  categorias em inglês, cliente dos vídeos imobiliários avulsos, logo em vetor.
- **Intro em vídeo (combinada em 2026-09-24, aguardando meu vídeo):** 3–5s em tela cheia,
  mudo, antes do hero; no fim dissolve "em areia" feito em código (WebGL: noise threshold +
  deslocamento + blur, sem lib nova), revelando o hero, cujas animações só começam depois.
  Só na 1ª visita; botão "Pular" + clique/scroll/tecla pulam; pula se não tocar em ~1,5s;
  reduced-motion pula. Specs: MP4 H.264 1920×1080 (opcional 1080×1920), ação no centro,
  último quadro escuro perto de `#030807`, sem som.
- `/cases` ainda no visual antigo. Domínio próprio (opcional).
- Ligar o Analytics no painel da Vercel (projeto → Analytics → Enable); só conta visitas
  depois de publicado.

## 8. Armadilhas conhecidas

- **Windows + Next:** não rodar `npm run build` com o `dev` ligado — corrompe `.next`
  (ENOENT `_buildManifest.js.tmp`). Parar o dev, apagar `.next`, reiniciar.
- **Testar animação:** o painel de preview oculto não roda `requestAnimationFrame`. Usar
  Edge headless com `--remote-debugging-port` (driver CDP em node, screenshots por
  `Page.captureScreenshot`). Largura real de celular se confere no painel com o preset
  mobile.
- **Git:** o repo não tem autor configurado. Commitar com
  `git -c user.name="Guilherme Conduta" -c user.email=gconduta.araujo@gmail.com commit ...`
- **Branches:** o trabalho acontece em `redesign/v4`, que é o que está em `origin/main`
  (produção). A `main` local está desatualizada — não partir dela.

## 9. Como trabalhar comigo

- Sou editor de vídeo, não engenheiro. Explique trade-offs pela consequência prática.
- Uma fase/pedido por vez. Antes de mudança grande, apresente o plano e espere aprovação.
- Se algo aqui estiver errado ou desatualizado, corrija este arquivo no mesmo commit.
