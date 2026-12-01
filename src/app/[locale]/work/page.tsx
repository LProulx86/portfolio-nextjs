import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/page-intro";

/**
 * Renders the work page.
 * @returns A page in progress.
 */
export default async function Work() {
  const navigation = await getTranslations("navigation");
  const placeholder = await getTranslations("placeholderPage");
  return <PageIntro title={navigation("work")} text={placeholder("text")} />;
}
