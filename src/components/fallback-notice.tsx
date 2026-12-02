import { getTranslations } from "next-intl/server";

/**
 * Renders the notice that some texts of the page are shown in English.
 * @returns The note, on the accent tint.
 */
export async function FallbackNotice() {
  const translate = await getTranslations("fallback");
  return (
    <aside className="mt-6 bg-accent-tint px-5 py-4">
      <p className="font-mono text-eyebrow tracking-[0.08em] text-accent uppercase">
        {translate("label")}
      </p>
      <p className="mt-1 text-small">{translate("text")}</p>
    </aside>
  );
}
