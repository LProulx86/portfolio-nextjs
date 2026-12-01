import type { Metadata } from "next";
import Link from "next/link";
import { notFound as english } from "@/messages/en";
import { notFound as french } from "@/messages/fr";
import "./globals.css";

export const metadata: Metadata = {
  title: `${english.title} / ${french.title}`,
};

/**
 * Answers every address that does not exist.
 * @returns The 404 document, in both languages.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <main>
          <h1>{english.title}</h1>
          <p>{english.text}</p>
          <p>
            <Link href="/en">{english.home}</Link>
          </p>
          <section lang="fr">
            <h2>{french.title}</h2>
            <p>{french.text}</p>
            <p>
              <Link href="/fr">{french.home}</Link>
            </p>
          </section>
        </main>
      </body>
    </html>
  );
}
