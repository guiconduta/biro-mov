import "../home.css";
import { HomePage, homeMetadata } from "@/components/site/HomePage";

export const metadata = homeMetadata("en");

export default function Page() {
  return <HomePage locale="en" />;
}
