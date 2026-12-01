import "server-only";
import { createHash } from "node:crypto";
import sharp from "sharp";
import {
  MAX_ASSET_BYTES,
  MAX_ASSET_SIDE,
  MAX_DOCUMENT_BYTES,
} from "@/server/db/schema";
import { ContentError } from "./content-error";
import { decodeSvg, findSvgProblems, looksLikeSvg } from "./svg";

const RASTER_FORMATS = {
  png: "image/png",
  jpeg: "image/jpeg",
  webp: "image/webp",
} as const;

type RasterFormat = keyof typeof RASTER_FORMATS;
type ImageMimeType = (typeof RASTER_FORMATS)[RasterFormat] | "image/svg+xml";

export type PreparedImage = {
  mimeType: ImageMimeType;
  data: Buffer;
  width: number;
  height: number;
  byteSize: number;
  sha256: string;
};

export type PreparedPdf = {
  data: Buffer;
  byteSize: number;
  sha256: string;
};

/**
 * Hashes a file.
 * @param data The file.
 * @returns Its SHA-256, in lowercase hexadecimal.
 */
export function sha256Of(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

/**
 * Tells whether sharp read a raster format the site accepts.
 * @param format The format sharp detected.
 * @returns True for PNG, JPEG and WebP.
 */
function isRasterFormat(format: string | undefined): format is RasterFormat {
  return format !== undefined && format in RASTER_FORMATS;
}

/**
 * Reads the format of an image from its content, not its name.
 * @param data The file.
 * @param label The file name, for the error message.
 * @returns The format sharp detected.
 * @throws {ContentError} When the file is not an image.
 */
async function detectFormat(data: Buffer, label: string): Promise<string> {
  try {
    const { format } = await sharp(data).metadata();
    return format;
  } catch {
    throw new ContentError(`${label}: not a readable image.`);
  }
}

/**
 * Checks an SVG, then keeps it as it is.
 * @param data The file.
 * @param label The file name, for the error message.
 * @returns The image and its dimensions.
 * @throws {ContentError} When the SVG is not UTF-8, contains something
 * unsafe, or cannot be read.
 */
async function prepareSvg(
  data: Buffer,
  label: string,
): Promise<Omit<PreparedImage, "byteSize" | "sha256">> {
  const text = decodeSvg(data);
  if (text === null) {
    throw new ContentError(`${label}: the SVG must be written in UTF-8.`);
  }
  const problems = findSvgProblems(text);
  if (problems.length > 0) {
    throw new ContentError(
      `${label}: the SVG contains ${problems.join(", ")}.`,
    );
  }
  const { format, width, height } = await sharp(data)
    .metadata()
    .catch(() => ({ format: undefined, width: 0, height: 0 }));
  if (format !== "svg") {
    throw new ContentError(`${label}: not a readable SVG.`);
  }
  return { mimeType: "image/svg+xml", data, width, height };
}

/**
 * Re-encodes a PNG, JPEG or WebP image, which drops its metadata (EXIF,
 * location, software) and applies its orientation.
 * @param data The file.
 * @param format Its format.
 * @returns The cleaned image and its dimensions.
 */
async function prepareRaster(
  data: Buffer,
  format: RasterFormat,
): Promise<Omit<PreparedImage, "byteSize" | "sha256">> {
  const { data: cleaned, info } = await sharp(data)
    .rotate()
    .toFormat(format, { quality: 90 })
    .toBuffer({ resolveWithObject: true });
  return {
    mimeType: RASTER_FORMATS[format],
    data: cleaned,
    width: info.width,
    height: info.height,
  };
}

/**
 * Checks the size limits of an image (content model, Asset rules).
 * @param image The prepared image.
 * @param label The file name, for the error message.
 * @throws {ContentError} When the image is too heavy or too large.
 */
function checkImageLimits(
  image: Omit<PreparedImage, "sha256">,
  label: string,
): void {
  if (image.byteSize > MAX_ASSET_BYTES) {
    throw new ContentError(`${label}: the image is over 1 MB.`);
  }
  if (Math.max(image.width, image.height) > MAX_ASSET_SIDE) {
    throw new ContentError(
      `${label}: the image is over ${MAX_ASSET_SIDE} pixels on its longest side.`,
    );
  }
}

/**
 * Turns an image file into what the asset table stores.
 * @param data The file.
 * @param label The file name, for error messages.
 * @returns The image, cleaned, measured and hashed.
 * @throws {ContentError} When the image is not accepted.
 */
export async function prepareImage(
  data: Buffer,
  label: string,
): Promise<PreparedImage> {
  const format = looksLikeSvg(data) ? "svg" : await detectFormat(data, label);
  let image: Omit<PreparedImage, "byteSize" | "sha256">;
  if (format === "svg") {
    image = await prepareSvg(data, label);
  } else if (isRasterFormat(format)) {
    image = await prepareRaster(data, format);
  } else {
    throw new ContentError(`${label}: use SVG, PNG, JPEG or WebP.`);
  }
  const measured = { ...image, byteSize: image.data.byteLength };
  checkImageLimits(measured, label);
  return { ...measured, sha256: sha256Of(image.data) };
}

/**
 * Turns a CV file into what the document table stores.
 * @param data The file.
 * @param label The file name, for error messages.
 * @returns The PDF, measured and hashed.
 * @throws {ContentError} When the file is not a PDF or is too heavy.
 */
export function preparePdf(data: Buffer, label: string): PreparedPdf {
  if (data.subarray(0, 5).toString("latin1") !== "%PDF-") {
    throw new ContentError(`${label}: not a PDF file.`);
  }
  if (data.byteLength > MAX_DOCUMENT_BYTES) {
    throw new ContentError(`${label}: the PDF is over 4 MB.`);
  }
  return { data, byteSize: data.byteLength, sha256: sha256Of(data) };
}
