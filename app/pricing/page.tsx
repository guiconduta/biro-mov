import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site } from "@/lib/catalog";
import { Navigation } from "@/components/site/Navigation";
import { Footer } from "@/components/site/Footer";
import { getStrings } from "@/content/i18n";

// Rota existe, mas fica fora do índice e do menu enquanto pricingEnabled=false.
export const metadata: Metadata = {
  title: "Pricing",
  robots: { index: false, follow: false },
};

export default function PricingPage() {
  if (!site.flags.pricingEnabled) notFound();

  return (
    <>
      <Navigation t={getStrings("pt")} />
      <main id="main" className="wrap section">
        <span className="eyebrow">Pricing</span>
        <h1 className="h-section" style={{ marginTop: 14 }}>Pacotes</h1>
        <p style={{ color: "var(--text-dim)", marginTop: 16 }}>
          [conteúdo de preços — a definir. Reaproveita a linguagem do orçamento BIRO.MOV.]
        </p>
      </main>
      <Footer t={getStrings("pt")} />
    </>
  );
}
