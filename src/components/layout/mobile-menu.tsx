import {
  NavigationLinks,
  type NavigationLink,
} from "@/components/layout/navigation-links";

const MENU_ID = "menu";
const BUTTON_CLASSES =
  "touch-target color-change justify-center font-mono text-label-sm text-text hover:text-accent";

export type MenuTexts = { label: string; menu: string; close: string };

/**
 * Renders the navigation of small screens: a button and the menu it opens.
 * @param props The menu props.
 * @param props.links The links.
 * @param props.texts The texts of the menu.
 * @returns The button and the menu.
 */
export function MobileMenu({
  links,
  texts,
}: {
  links: NavigationLink[];
  texts: MenuTexts;
}) {
  return (
    <div className="lg:hidden">
      <button type="button" popoverTarget={MENU_ID} className={BUTTON_CLASSES}>
        {texts.menu}
      </button>
      <nav
        id={MENU_ID}
        popover="auto"
        aria-label={texts.label}
        className="menu inset-x-0 top-0 m-0 max-h-dvh w-full max-w-none overflow-y-auto border-b border-border bg-bg pt-[env(safe-area-inset-top)] lg:hidden"
      >
        <div className="page-container flex justify-end py-4">
          <button
            type="button"
            popoverTarget={MENU_ID}
            popoverTargetAction="hide"
            className={BUTTON_CLASSES}
          >
            {texts.close}
          </button>
        </div>
        <NavigationLinks
          links={links}
          className="page-container pb-8"
          linkClassName="w-full py-2 font-display text-card"
        />
      </nav>
    </div>
  );
}
