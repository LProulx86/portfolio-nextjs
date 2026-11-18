import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Laurent Proulx",
  robots: { index: false, follow: false },
};

/**
 * Wraps every page in the document and its global styles.
 * @param props The layout props.
 * @param props.children The page to render.
 * @returns The HTML document.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
