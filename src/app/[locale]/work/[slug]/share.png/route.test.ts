import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  getCaseStudy,
  listCaseStudies,
  type CaseStudy,
  type CaseStudySummary,
} from "@/server/content";
import { pageShareImage } from "@/server/og/share-image";
import { GET } from "./route";

vi.mock("@/server/content", () => ({
  getCaseStudy: vi.fn(),
  listCaseStudies: vi.fn(),
}));
vi.mock("@/server/og/share-image", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/og/share-image")>()),
  pageShareImage: vi.fn(async () => new Response("png")),
}));
vi.mock("server-only", () => ({}));

const LIST = [{ slug: "praxar" }, { slug: "brio" }, { slug: "plugin" }];

/**
 * Asks for the share image of a case study.
 * @param locale The language in the URL.
 * @param slug The slug in the URL.
 * @returns The response.
 */
function request(locale: string, slug: string): Promise<Response> {
  return GET(
    new Request(`https://site.test/${locale}/work/${slug}/share.png`),
    {
      params: Promise.resolve({ locale, slug }),
    },
  );
}

beforeEach(() => {
  vi.mocked(pageShareImage).mockClear();
  vi.mocked(listCaseStudies).mockResolvedValue(LIST as CaseStudySummary[]);
  vi.mocked(getCaseStudy).mockImplementation(async (slug) =>
    slug === "brio" ? ({ slug, title: "Brio" } as CaseStudy) : null,
  );
});

describe("GET /[locale]/work/[slug]/share.png", () => {
  it("draws the place of the case study and its title", async () => {
    const response = await request("fr", "brio");
    expect(await response.text()).toBe("png");
    expect(pageShareImage).toHaveBeenCalledWith({
      eyebrow: "Étude de cas 02 / 03",
      title: "Brio",
    });
  });

  it("answers 404 for an unknown case study", async () => {
    expect((await request("en", "nope")).status).toBe(404);
    expect(pageShareImage).not.toHaveBeenCalled();
  });

  it("answers 404 for an unknown language", async () => {
    expect((await request("de", "brio")).status).toBe(404);
    expect(pageShareImage).not.toHaveBeenCalled();
  });
});
