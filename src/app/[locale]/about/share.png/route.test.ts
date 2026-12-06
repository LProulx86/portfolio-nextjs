import { describe, expect, it, vi } from "vitest";
import { sectionShareImage } from "@/server/og/share-image";
import { GET } from "./route";

vi.mock("@/server/og/share-image", () => ({
  sectionShareImage: vi.fn(async () => new Response("png")),
}));

/**
 * Asks for the share image of the about page.
 * @param locale The language in the URL.
 * @returns The response.
 */
function request(locale: string): Promise<Response> {
  return GET(new Request(`https://site.test/${locale}/about/share.png`), {
    params: Promise.resolve({ locale }),
  });
}

describe("GET /[locale]/about/share.png", () => {
  it("serves the image of the about page in its language", async () => {
    expect(await (await request("fr")).text()).toBe("png");
    expect(sectionShareImage).toHaveBeenCalledWith("fr", "about");
  });

  it("answers 404 for an unknown language", async () => {
    expect((await request("de")).status).toBe(404);
  });
});
