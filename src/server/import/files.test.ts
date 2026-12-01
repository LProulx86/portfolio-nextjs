import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { ContentError } from "./content-error";
import { prepareImage, preparePdf, sha256Of } from "./files";

/**
 * Creates a plain image carrying EXIF metadata.
 * @param format The format to encode.
 * @param width The width in pixels.
 * @param height The height in pixels.
 * @returns The encoded file.
 */
function imageWithExif(
  format: "png" | "jpeg" | "webp",
  width = 40,
  height = 20,
): Promise<Buffer> {
  return sharp({
    create: { width, height, channels: 3, background: "#336699" },
  })
    .withExif({ IFD0: { Artist: "Sample Author", Software: "Sample App" } })
    .toFormat(format)
    .toBuffer();
}

describe("prepareImage", () => {
  it.each(["png", "jpeg", "webp"] as const)(
    "removes the metadata of a %s image and measures it",
    async (format) => {
      const original = await imageWithExif(format);
      expect((await sharp(original).metadata()).exif).toBeDefined();

      const image = await prepareImage(original, `image.${format}`);

      expect((await sharp(image.data).metadata()).exif).toBeUndefined();
      expect(image).toMatchObject({
        mimeType: `image/${format}`,
        width: 40,
        height: 20,
        byteSize: image.data.byteLength,
        sha256: sha256Of(image.data),
      });
    },
  );

  it("keeps a safe SVG as it is and reads its size", async () => {
    const svg = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="100"><rect width="300" height="100"/></svg>',
    );
    const image = await prepareImage(svg, "diagram.svg");
    expect(image.data.equals(svg)).toBe(true);
    expect(image).toMatchObject({
      mimeType: "image/svg+xml",
      width: 300,
      height: 100,
    });
  });

  it("refuses an unsafe SVG", async () => {
    const svg = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><script>alert(1)</script></svg>',
    );
    await expect(prepareImage(svg, "diagram.svg")).rejects.toThrow(
      "diagram.svg: the SVG contains elements a diagram does not need (<script>).",
    );
  });

  it("refuses an SVG that is not UTF-8, before reading it as an image", async () => {
    const svg = Buffer.concat([
      Buffer.from([0xff, 0xfe]),
      Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
        "utf16le",
      ),
    ]);
    await expect(prepareImage(svg, "diagram.svg")).rejects.toThrow(
      "diagram.svg: the SVG must be written in UTF-8.",
    );
  });

  it("refuses an image over 4000 pixels on its longest side", async () => {
    const wide = await sharp({
      create: { width: 4001, height: 1, channels: 3, background: "#000" },
    })
      .png()
      .toBuffer();
    await expect(prepareImage(wide, "wide.png")).rejects.toThrow(ContentError);
  });

  it("refuses a file that is not an image", async () => {
    await expect(
      prepareImage(Buffer.from("not an image"), "notes.png"),
    ).rejects.toThrow("notes.png: not a readable image.");
  });

  it("refuses an image format the site does not serve", async () => {
    const gif = await sharp({
      create: { width: 2, height: 2, channels: 3, background: "#000" },
    })
      .gif()
      .toBuffer();
    await expect(prepareImage(gif, "image.gif")).rejects.toThrow(
      "image.gif: use SVG, PNG, JPEG or WebP.",
    );
  });
});

describe("preparePdf", () => {
  it("hashes and measures a PDF", () => {
    const pdf = Buffer.from("%PDF-1.4\n%%EOF\n");
    expect(preparePdf(pdf, "cv.pdf")).toEqual({
      data: pdf,
      byteSize: pdf.byteLength,
      sha256: sha256Of(pdf),
    });
  });

  it("refuses a file that is not a PDF", () => {
    expect(() => preparePdf(Buffer.from("hello"), "cv.pdf")).toThrow(
      "cv.pdf: not a PDF file.",
    );
  });

  it("refuses a PDF over 4 MB", () => {
    const heavy = Buffer.concat([
      Buffer.from("%PDF-"),
      Buffer.alloc(4 * 1024 * 1024),
    ]);
    expect(() => preparePdf(heavy, "cv.pdf")).toThrow(
      "cv.pdf: the PDF is over 4 MB.",
    );
  });
});
