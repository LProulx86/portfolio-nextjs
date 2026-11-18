import type { Locale } from "./schemas";

type FieldTexts<FieldName extends string> = {
  [Field in FieldName]: string | null;
};

const isFilled = (value: string | null | undefined): value is string =>
  value != null && value.trim() !== "";

export function pickTranslation<FieldName extends string>(
  fields: readonly FieldName[],
  locale: Locale,
  english: FieldTexts<FieldName>,
  french: FieldTexts<FieldName> | undefined,
): { values: FieldTexts<FieldName>; fallbackFields: FieldName[] } {
  const values = {} as FieldTexts<FieldName>;
  const fallbackFields: FieldName[] = [];

  for (const field of fields) {
    const own = locale === "fr" ? french?.[field] : english[field];
    if (isFilled(own)) {
      values[field] = own;
    } else if (locale === "fr" && isFilled(english[field])) {
      values[field] = english[field];
      fallbackFields.push(field);
    } else {
      values[field] = null;
    }
  }

  return { values, fallbackFields };
}
