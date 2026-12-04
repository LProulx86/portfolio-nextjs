import { mediaPath, type Figure as FigureData } from "@/server/content";

/**
 * Gives the language of a text of a figure that came from English.
 * @param figure The figure.
 * @param field The text.
 * @returns "en" when the text fell back, otherwise nothing.
 */
function fallbackLang(figure: FigureData, field: "alt" | "caption") {
  return figure.fallbackFields.includes(field) ? "en" : undefined;
}

/**
 * Renders an image of a case study, with its caption. The image links to its
 * file, to open it full size.
 * @param props The figure props.
 * @param props.figure The image, its texts and its size.
 * @param props.openLabel The text that names the link, for screen readers.
 * @returns The figure.
 */
export function Figure({
  figure,
  openLabel,
}: {
  figure: FigureData;
  openLabel: string;
}) {
  const src = mediaPath(figure);
  return (
    <figure>
      <a
        href={src}
        className="block border border-border-strong bg-accent-tint shadow-sm"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={figure.alt}
          lang={fallbackLang(figure, "alt")}
          width={figure.width}
          height={figure.height}
          loading="lazy"
          decoding="async"
          className="h-auto w-full"
        />
        <span className="sr-only">{openLabel}</span>
      </a>
      {figure.caption && (
        <figcaption
          lang={fallbackLang(figure, "caption")}
          className="mt-3 font-mono text-label text-text-muted"
        >
          {figure.caption}
        </figcaption>
      )}
    </figure>
  );
}
