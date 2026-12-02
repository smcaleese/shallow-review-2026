import TextPage from "@/components/TextPage";
import { APP_SHORT_TITLE } from "@/constants/app";

export const metadata = {
  title: `2026 in brief | ${APP_SHORT_TITLE}`,
  description: "What happened in technical AI safety in 2026",
};

export default function Page() {
  return <TextPage page="editorial" breadcrumb="2026 in brief" title="2026 in Brief" />;
}
