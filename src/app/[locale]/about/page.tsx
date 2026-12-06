import { PageTransition } from "@/components/layout/page-transition";
import type { Metadata } from "next";
import { getMessages, getTranslations } from "next-intl/server";
import Link from "next/link";
import { SkillGroups } from "@/components/about/skill-groups";
import { PageIntro } from "@/components/ui/page-intro";
import { SectionHeading } from "@/components/ui/section-heading";
import { BUILDING_PATH } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/page-metadata";
import { currentLocale } from "@/i18n/request";
import { PROFILE } from "@/profile";

const SKILLS_ID = "skills";

/**
 * Gives the title and the description of the about page.
 * @returns The metadata, in the language of the path.
 */
export async function generateMetadata(): Promise<Metadata> {
  const navigation = await getTranslations("navigation");
  const about = await getTranslations("about");
  return pageMetadata({
    locale: await currentLocale(),
    path: "/about",
    title: `${navigation("about")} · ${PROFILE.name}`,
    description: about("lead"),
    ownShareImage: true,
  });
}

/**
 * Renders the about page.
 * @returns The about text, then the skills in their groups.
 */
export default async function About() {
  const navigation = await getTranslations("navigation");
  const translate = await getTranslations("about");
  const { about } = await getMessages();
  const locale = await currentLocale();
  return (
    <PageTransition>
      <PageIntro title={navigation("about")} text={translate("lead")}>
        <div className="flex max-w-reading flex-col gap-4 text-body">
          {about.paragraphs.map((paragraph, index) => (
            <p key={index}>
              {paragraph}
              {index === about.paragraphs.length - 1 && (
                <>
                  {" "}
                  <Link
                    href={`/${locale}${BUILDING_PATH}`}
                    className="text-accent underline underline-offset-4 color-change hover:text-text"
                  >
                    {translate("buildingLink")}
                  </Link>
                </>
              )}
            </p>
          ))}
        </div>
      </PageIntro>
      <section
        aria-labelledby={SKILLS_ID}
        className="page-container pb-12 lg:pb-18"
      >
        <SectionHeading id={SKILLS_ID} label={translate("skills")} />
        <SkillGroups groups={about.skillGroups} />
      </section>
    </PageTransition>
  );
}
