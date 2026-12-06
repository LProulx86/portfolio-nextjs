import packageJson from "../package.json";

/**
 * Gives the major version of a dependency.
 * @param range The version in package.json, such as "16.4.6" or "^19.3.0".
 * @returns The major version, such as "16".
 */
export function majorVersion(range: string): string {
  return range.replace(/^\D*/, "").split(".")[0];
}

/** The major versions of Next.js and React the site runs on. */
export const STACK_VERSIONS = {
  next: majorVersion(packageJson.dependencies.next),
  react: majorVersion(packageJson.dependencies.react),
};
