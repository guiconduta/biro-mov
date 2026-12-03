import "./home.css";
import { HomePage, homeMetadata } from "@/components/site/HomePage";

// português na raiz; inglês em /en e espanhol em /es (ver content/i18n.ts e middleware.ts)
export const metadata = homeMetadata("pt");

export default function Page() {
  return <HomePage locale="pt" />;
}
