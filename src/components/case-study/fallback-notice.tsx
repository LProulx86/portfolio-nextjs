import { getTranslations } from "next-intl/server";
import { Note } from "@/components/ui/note";

/**
 * Renders the notice that some texts of the page are shown in English.
 * @param props The notice props.
 * @param props.className The classes that place the notice.
 * @returns The note.
 */
export async function FallbackNotice({ className }: { className?: string }) {
  const translate = await getTranslations("fallback");
  return (
    <Note
      label={translate("label")}
      text={translate("text")}
      className={className}
    />
  );
}
