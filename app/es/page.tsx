import "../home.css";
import { HomePage, homeMetadata } from "@/components/site/HomePage";

export const metadata = homeMetadata("es");

export default function Page() {
  return <HomePage locale="es" />;
}
