import { PageTransition } from "@/components/layout/page-transition";
import type { Metadata } from "next";
import { getMessages, getTranslations } from "next-intl/server";
import { BuildingFacts } from "@/components/building/facts";
import { BuildingSection } from "@/components/building/section";
import { PageIntro } from "@/components/ui/page-intro";
import { BUILDING_PATH } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/page-metadata";
import { currentLocale } from "@/i18n/request";
import { PROFILE } from "@/profile";
import { STACK_VERSIONS } from "@/stack-versions";

/**
 * Gives the title and the description of the page that tells how the site is
 * built.
 * @returns The metadata, in the language of the path.
 */
export async function generateMetadata(): Promise<Metadata> {
  const translate = await getTranslations("building");
  return pageMetadata({
    locale: await currentLocale(),
    path: BUILDING_PATH,
    title: `${translate("title")} · ${PROFILE.name}`,
    description: translate("lead"),
    ownShareImage: true,
  });
}

/**
 * Renders the page that tells how the site is built.
 * @returns The facts at a glance, then each part of the story with its links.
 */
export default async function HowItsBuilt() {
  const translate = await getTranslations("building");
  const { building } = await getMessages();
  return (
    <PageTransition>
      <PageIntro title={translate("title")} text={translate("lead")}>
        <BuildingFacts
          label={translate("glance")}
          facts={[
            {
              label: translate("stack.label"),
              value: translate("stack.value", STACK_VERSIONS),
            },
            ...building.facts,
          ]}
        />
      </PageIntro>
      <div className="page-container flex flex-col gap-12 pb-12 lg:gap-16 lg:pb-18">
        {building.sections.map((section) => (
          <BuildingSection
            key={section.id}
            section={section}
            readMore={translate("readMore")}
          />
        ))}
      </div>
    </PageTransition>
  );
}
