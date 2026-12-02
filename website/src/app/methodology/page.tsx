import TextPage from "@/components/TextPage";
import { APP_SHORT_TITLE } from "@/constants/app";

export const metadata = {
  title: `Methods | ${APP_SHORT_TITLE}`,
  description: "Structure, scope, sources and processing of the review, and other reviews",
};

export default function Page() {
  return <TextPage page="methods" breadcrumb="Methods" title="Methodology" />;
}
