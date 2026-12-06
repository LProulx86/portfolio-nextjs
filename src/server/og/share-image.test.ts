import { beforeEach, describe, expect, it, vi } from "vitest";
import { pngResponse } from "./png-response";
import { pageShareImage, sectionShareImage } from "./share-image";

vi.mock("server-only", () => ({}));
vi.mock("./brand", () => ({
  BRAND_COLOURS: {},
  brandFonts: vi.fn(async () => []),
}));
vi.mock("next/og", () => ({
  ImageResponse: vi.fn(function drawing(this: object, element: unknown) {
    Object.assign(this, { element });
  }),
}));
vi.mock("./png-response", () => ({
  pngResponse: vi.fn(async (key: string, draw: () => Promise<object>) =>
    Response.json({ key, drawing: await draw() }),
  ),
}));

/**
 * Gives the key and the drawn texts of a served share image.
 * @param response The response of the share image.
 * @returns The cache key, and the drawing as text.
 */
async function served(response: Promise<Response>) {
  const { key, drawing } = await (await response).json();
  return { key: key as string, texts: JSON.stringify(drawing) };
}

beforeEach(() => {
  vi.mocked(pngResponse).mockClear();
});

describe("pageShareImage", () => {
  it("draws the small line, the title and my name", async () => {
    const { texts } = await served(
      pageShareImage({ eyebrow: "Case study 01 / 03", title: "Brio" }),
    );
    expect(texts).toContain("Case study 01 / 03");
    expect(texts).toContain("Brio");
    expect(texts).toContain("Laurent Proulx");
  });

  it("keeps two pages apart even when a dash joins their texts", async () => {
    const first = await served(pageShareImage({ eyebrow: "A-B", title: "C" }));
    const second = await served(pageShareImage({ eyebrow: "A", title: "B-C" }));
    expect(first.key).not.toBe(second.key);
  });
});

describe("sectionShareImage", () => {
  it("draws where I am and the name of the page, in its language", async () => {
    const { texts } = await served(sectionShareImage("fr", "about"));
    expect(texts).toContain("Basé à Québec");
    expect(texts).toContain("À propos");
  });
});
