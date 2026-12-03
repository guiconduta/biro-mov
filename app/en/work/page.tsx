import "../../home.css";
import "../../work/work.css";
import { WorkPage, workMetadata } from "@/components/work/WorkPage";

export const metadata = workMetadata("en");

export default function Page() {
  return <WorkPage locale="en" />;
}
