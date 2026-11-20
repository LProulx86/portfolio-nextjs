import "server-only";
import type { Locale } from "./schemas";

type FieldTexts<FieldName extends string> = {
  [Field in FieldName]: string | null;
};

/** The translations of several items, keyed by item id, in each language. */
export type TranslationsByLocale<TranslationRow> = {
  en: Map<number, TranslationRow>;
  fr: Map<number, TranslationRow>;
};

/**
 * Tells whether a text has something to show.
 * @param value The text to check.
 * @returns True when the text is present and not only spaces.
 */
function isFilled(value: string | null | undefined): value is string {
  return value != null && value.trim() !== "";
}

/**
 * Sorts translation rows by language, keyed by the id of their item.
 * @param rows The translation rows, in any language.
 * @param itemIdOf Reads the id of the item a row translates.
 * @returns The English and the French rows, each keyed by item id.
 */
export function splitByLocale<TranslationRow extends { locale: Locale }>(
  rows: TranslationRow[],
  itemIdOf: (row: TranslationRow) => number,
): TranslationsByLocale<TranslationRow> {
  const translations: TranslationsByLocale<TranslationRow> = {
    en: new Map(),
    fr: new Map(),
  };
  for (const row of rows) translations[row.locale].set(itemIdOf(row), row);
  return translations;
}

/**
 * Picks each field from the French translation when it is filled, and from
 * the English one otherwise (decision 0004).
 * @param fields The fields to pick.
 * @param locale The language of the page.
 * @param english The English translation, which every published item has.
 * @param french The French translation, when one is published.
 * @returns The picked values, and the fields that came from English on a
 * French page. A field empty in both languages is null and not listed.
 */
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
