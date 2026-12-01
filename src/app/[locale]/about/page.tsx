import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/page-intro";

/**
 * Renders the about page.
 * @returns A page in progress.
 */
export default async function About() {
  const navigation = await getTranslations("navigation");
  const placeholder = await getTranslations("placeholderPage");
  return <PageIntro title={navigation("about")} text={placeholder("text")} />;
}
