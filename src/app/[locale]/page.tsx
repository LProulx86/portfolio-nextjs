import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/page-intro";

/**
 * Renders the home page.
 * @returns The home page, in the language of the path.
 */
export default async function Home() {
  const site = await getTranslations("site");
  const home = await getTranslations("home");
  return <PageIntro title={site("name")} text={home("status")} />;
}
