import { PageTransition } from "@/components/layout/page-transition";
import type { Metadata } from "next";
import { getMessages, getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/ui/page-intro";
import { PRIVACY_PATH } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/page-metadata";
import { currentLocale } from "@/i18n/request";
import { PROFILE } from "@/profile";

/**
 * Gives the title and the description of the privacy page.
 * @returns The metadata, in the language of the path.
 */
export async function generateMetadata(): Promise<Metadata> {
  const translate = await getTranslations("privacy");
  return pageMetadata({
    locale: await currentLocale(),
    path: PRIVACY_PATH,
    title: `${translate("title")} · ${PROFILE.name}`,
    description: translate("lead"),
  });
}

/**
 * Renders the privacy page.
 * @returns What the visit counter keeps, for how long, and why.
 */
export default async function Privacy() {
  const translate = await getTranslations("privacy");
  const { privacy } = await getMessages();
  return (
    <PageTransition>
      <PageIntro title={translate("title")} text={translate("lead")} />
      <div className="page-container flex flex-col gap-12 pb-12 lg:gap-16 lg:pb-18">
        {privacy.sections.map(({ id, heading, paragraphs }) => (
          <section
            key={id}
            aria-labelledby={`${id}-title`}
            className="flex max-w-reading flex-col gap-4"
          >
            <h2 id={`${id}-title`} className="font-display text-heading">
              {heading}
            </h2>
            {paragraphs.map((paragraph, index) => (
              <p key={index} className="text-body">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </PageTransition>
  );
}
