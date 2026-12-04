import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCvFile, type CvFile } from "@/server/content";
import { GET } from "./route";

vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/server/content", () => ({ getCvFile: vi.fn() }));

const SHA = "a".repeat(64);

const CV: CvFile = {
  mimeType: "application/pdf",
  data: new TextEncoder().encode("%PDF-1.7"),
  byteSize: 8,
  sha256: SHA,
  filename: "laurent-proulx-cv-en.pdf",
  updatedAt: new Date("2026-12-01T00:00:00Z"),
};

/**
 * Asks for the CV of a language.
 * @param locale The language in the URL.
 * @param headers The request headers.
 * @returns The response.
 */
function request(locale: string, headers: HeadersInit = {}): Promise<Response> {
  return GET(new Request(`https://site.test/${locale}/cv.pdf`, { headers }), {
    params: Promise.resolve({ locale }),
  });
}

beforeEach(() => {
  vi.mocked(getCvFile).mockReset();
});

describe("GET /[locale]/cv.pdf", () => {
  it("serves the PDF inline, with its name and cache headers", async () => {
    vi.mocked(getCvFile).mockReturnValue(CV);
    const response = await request("en");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/pdf");
    expect(response.headers.get("content-disposition")).toContain(
      'inline; filename="laurent-proulx-cv-en.pdf"',
    );
    expect(response.headers.get("cache-control")).toBe(
      "public, max-age=3600, must-revalidate",
    );
    expect(response.headers.get("etag")).toBe(`"${SHA}"`);
    expect(await response.text()).toBe("%PDF-1.7");
  });

  it("answers 304 when the browser has the same version", async () => {
    vi.mocked(getCvFile).mockReturnValue(CV);
    const response = await request("fr", { "if-none-match": `"${SHA}"` });
    expect(response.status).toBe(304);
    expect(getCvFile).toHaveBeenCalledWith("fr");
  });

  it.each([`W/"${SHA}"`, `"old", "${SHA}"`, "*"])(
    "answers 304 when If-None-Match is %s",
    async (ifNoneMatch) => {
      vi.mocked(getCvFile).mockReturnValue(CV);
      const response = await request("en", { "if-none-match": ifNoneMatch });
      expect(response.status).toBe(304);
    },
  );

  it("serves the PDF when the browser has another version", async () => {
    vi.mocked(getCvFile).mockReturnValue(CV);
    const response = await request("en", { "if-none-match": '"old"' });
    expect(response.status).toBe(200);
  });

  it("answers 404 when no CV is published", async () => {
    vi.mocked(getCvFile).mockReturnValue(null);
    expect((await request("en")).status).toBe(404);
  });

  it("answers 404 for an unknown language, without reading the database", async () => {
    expect((await request("de")).status).toBe(404);
    expect(getCvFile).not.toHaveBeenCalled();
  });
});
