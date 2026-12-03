import { NextResponse, type NextRequest } from "next/server";

/**
 * Primeira visita pelo link principal (biro-mov.vercel.app ou /work): escolhe o idioma pelo país
 * de onde a pessoa acessa, com a informação que a própria Vercel manda (x-vercel-ip-country).
 *   Brasil e Portugal → português (fica onde está)
 *   países de língua espanhola → /es
 *   resto do mundo → /en
 * Quem já escolheu no botão PT/EN/ES do menu tem a escolha respeitada (cookie biro-lang).
 * Links diretos para /en e /es nunca são desviados. Robôs (Google, prévias do WhatsApp etc.)
 * não são desviados, para o Google indexar cada idioma no seu próprio endereço.
 */
const SPANISH = new Set([
  "AR", "BO", "CL", "CO", "CR", "CU", "DO", "EC", "ES", "GQ", "GT", "HN", "MX", "NI", "PA", "PE", "PR", "PY", "SV", "UY", "VE",
]);
const PORTUGUESE = new Set(["BR", "PT", "AO", "MZ", "CV", "GW", "ST", "TL"]);
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|linkedin|preview|discord|vercel|lighthouse/i;

export function middleware(req: NextRequest) {
  if (BOT.test(req.headers.get("user-agent") ?? "")) return NextResponse.next();

  const chosen = req.cookies.get("biro-lang")?.value;
  let locale: "pt" | "en" | "es";
  if (chosen === "pt" || chosen === "en" || chosen === "es") {
    locale = chosen;
  } else {
    const country = req.headers.get("x-vercel-ip-country")?.toUpperCase();
    // sem país (rodando no computador, por exemplo) fica em português
    if (!country || PORTUGUESE.has(country)) locale = "pt";
    else if (SPANISH.has(country)) locale = "es";
    else locale = "en";
  }
  if (locale === "pt") return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${url.pathname === "/" ? "" : url.pathname}`;
  // 307: desvio temporário — o endereço principal continua sendo o português para o Google
  return NextResponse.redirect(url, 307);
}

// só o link principal e a biblioteca passam por aqui; o resto do site nem chega a rodar isto
export const config = { matcher: ["/", "/work"] };
