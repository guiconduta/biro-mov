import "../home.css";
import "./work.css";
import { WorkPage, workMetadata } from "@/components/work/WorkPage";

export const metadata = workMetadata("pt");

export default function Page() {
  return <WorkPage locale="pt" />;
}
