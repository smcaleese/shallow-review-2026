import TextPage from "@/components/TextPage";
import { APP_SHORT_TITLE } from "@/constants/app";

export const metadata = {
  title: `Inactive | ${APP_SHORT_TITLE}`,
  description: "Agendas and organizations with no public technical AI safety output in 2026",
};

export default function Page() {
  return <TextPage page="inactive" breadcrumb="Inactive" title="Agendas Without Public Outputs" />;
}
