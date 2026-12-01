import { getTranslations } from "next-intl/server";

/**
 * Renders the home page.
 * @returns The home page, in the language of the path.
 */
export default async function Home() {
  const site = await getTranslations("site");
  const home = await getTranslations("home");
  return (
    <main>
      <h1>{site("name")}</h1>
      <p>{home("status")}</p>
    </main>
  );
}
