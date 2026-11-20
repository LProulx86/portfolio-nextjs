import "server-only";

export type LogLevel = "info" | "warn" | "error";
export type LogFields = Record<string, unknown>;

export type Logger = Record<
  LogLevel,
  (event: string, fields?: LogFields) => void
>;

export const REDACTED = "[redacted]";

/** Words that mark a field as a secret or as text a visitor wrote. */
const SENSITIVE_WORDS = new Set([
  "password",
  "passwd",
  "secret",
  "token",
  "authorization",
  "cookie",
  "apikey",
  "body",
  "message",
  "content",
  "text",
  "email",
  "phone",
]);

const MAX_TEXT_LENGTH = 1000;
const MAX_ITEMS = 50;
const MAX_DEPTH = 5;

/**
 * Splits a field name into lowercase words, at capitals, digits and
 * separators.
 * @param key The field name, such as "senderEmail" or "set-cookie".
 * @returns Its words, such as ["sender", "email"].
 */
function wordsOf(key: string): string[] {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((word) => word.toLowerCase());
}

/**
 * Tells whether a field must not reach the logs.
 * @param key The field name.
 * @returns True for a secret or a text a visitor wrote.
 */
export function isSensitiveKey(key: string): boolean {
  const words = wordsOf(key);
  const joined = words.join("");
  return (
    words.some((word) => SENSITIVE_WORDS.has(word)) ||
    joined.includes("apikey") ||
    joined.includes("password")
  );
}

/**
 * Describes an error for the logs.
 * @param error The error.
 * @returns Its name, message, digest and stack.
 */
function describeError(error: Error): LogFields {
  const digest = "digest" in error ? String(error.digest) : undefined;
  return {
    name: error.name,
    message: error.message.slice(0, MAX_TEXT_LENGTH),
    digest,
    stack: error.stack,
  };
}

/**
 * Keeps the first items of a list, and says how many were left out.
 * @param items The items, already made safe.
 * @param total How many there were.
 * @returns The kept items, followed by a note when some were left out.
 */
function limitItems(items: unknown[], total: number): unknown[] {
  return total > MAX_ITEMS ? [...items, `[${total - MAX_ITEMS} more]`] : items;
}

/**
 * Copies the fields of an object, replacing sensitive ones and keeping the
 * first fields only.
 * @param entries The fields.
 * @param depth How deep the object is.
 * @returns The fields, safe to log.
 */
function redactEntries(entries: [string, unknown][], depth: number): LogFields {
  const fields: LogFields = Object.fromEntries(
    entries
      .slice(0, MAX_ITEMS)
      .map(([key, field]) => [
        key,
        isSensitiveKey(key) ? REDACTED : redact(field, depth + 1),
      ]),
  );
  if (entries.length > MAX_ITEMS) {
    fields["[more fields]"] = entries.length - MAX_ITEMS;
  }
  return fields;
}

/**
 * Copies a value, replacing sensitive fields and cutting long texts and
 * lists.
 * @param value The value to copy.
 * @param depth How deep the copy is.
 * @returns The value, safe to log.
 */
export function redact(value: unknown, depth = 0): unknown {
  if (value instanceof Error) return describeError(value);
  if (typeof value === "string") return value.slice(0, MAX_TEXT_LENGTH);
  if (typeof value === "bigint") return value.toString();
  if (value === null || typeof value !== "object") return value;
  if (value instanceof Date) return value.toISOString();
  if (value instanceof URL) return `${value.origin}${value.pathname}`;
  if (ArrayBuffer.isView(value) || value instanceof ArrayBuffer) {
    return `[${value.byteLength} bytes]`;
  }
  if (depth >= MAX_DEPTH) return "[too deep]";
  if (value instanceof Headers || value instanceof Map) {
    return redactEntries([...value.entries()], depth);
  }
  const items =
    value instanceof Set ? [...value] : Array.isArray(value) ? value : null;
  if (items) {
    const kept = items
      .slice(0, MAX_ITEMS)
      .map((item) => redact(item, depth + 1));
    return limitItems(kept, items.length);
  }
  return redactEntries(Object.entries(value), depth);
}

/**
 * Writes one log line to the console.
 * @param level How serious the event is.
 * @param line The JSON line.
 */
function writeToConsole(level: LogLevel, line: string): void {
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

/**
 * Creates a logger that writes one JSON line per event, whose time, level and
 * event replace any field of the same name.
 * @param write Writes a line.
 * @param clock Gives the current time.
 * @returns The logger, with one function per level.
 */
export function createLogger(
  write: (level: LogLevel, line: string) => void = writeToConsole,
  clock: () => Date = () => new Date(),
): Logger {
  /**
   * Builds the function of one level.
   * @param level The level.
   * @returns A function that logs an event and its fields.
   */
  function logAt(level: LogLevel) {
    return (event: string, fields: LogFields = {}) => {
      const entry = {
        ...(redact(fields) as LogFields),
        time: clock().toISOString(),
        level,
        event,
      };
      write(level, JSON.stringify(entry));
    };
  }

  return { info: logAt("info"), warn: logAt("warn"), error: logAt("error") };
}

export const logger = createLogger();
