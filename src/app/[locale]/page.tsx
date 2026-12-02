import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/page-intro";
import { PROFILE } from "@/profile";

/**
 * Renders the home page.
 * @returns The home page, in the language of the path.
 */
export default async function Home() {
  const home = await getTranslations("home");
  return <PageIntro title={PROFILE.name} text={home("status")} />;
}
