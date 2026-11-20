import "server-only";

export type LogLevel = "info" | "warn" | "error";
export type LogFields = Record<string, unknown>;

export type Logger = Record<
  LogLevel,
  (event: string, fields?: LogFields) => void
>;

export const REDACTED = "[redacted]";

/** Keys whose values are secrets, wherever they appear in the key. */
const SECRET_KEY_PARTS = [
  "password",
  "secret",
  "token",
  "authorization",
  "cookie",
  "apikey",
];

/** Keys whose values a visitor wrote, such as a contact message. */
const VISITOR_TEXT_KEYS = ["body", "message", "content", "text", "email"];

const MAX_TEXT_LENGTH = 1000;
const MAX_DEPTH = 5;

/**
 * Tells whether a field must not reach the logs.
 * @param key The field name.
 * @returns True for a secret or a text a visitor wrote.
 */
export function isSensitiveKey(key: string): boolean {
  const normalized = key.toLowerCase().replace(/[-_]/g, "");
  return (
    SECRET_KEY_PARTS.some((part) => normalized.includes(part)) ||
    VISITOR_TEXT_KEYS.includes(normalized)
  );
}

/**
 * Describes an error for the logs. Its message and stack stay on the server:
 * visitors only see a generic page.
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
 * Copies a value, replacing sensitive fields and cutting long texts.
 * @param value The value to copy.
 * @param depth How deep the copy is, to stop on deep or circular values.
 * @returns The value, safe to log.
 */
export function redact(value: unknown, depth = 0): unknown {
  if (value instanceof Error) return describeError(value);
  if (typeof value === "string") return value.slice(0, MAX_TEXT_LENGTH);
  if (value === null || typeof value !== "object") return value;
  if (depth >= MAX_DEPTH) return "[too deep]";
  if (Array.isArray(value)) return value.map((item) => redact(item, depth + 1));
  return Object.fromEntries(
    Object.entries(value).map(([key, field]) => [
      key,
      isSensitiveKey(key) ? REDACTED : redact(field, depth + 1),
    ]),
  );
}

/**
 * Writes one log line to the console, which Fly collects.
 * @param level How serious the event is.
 * @param line The JSON line.
 */
function writeToConsole(level: LogLevel, line: string): void {
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

/**
 * Creates a logger that writes one JSON line per event.
 * @param write Writes a line, to capture it in tests.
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
        time: clock().toISOString(),
        level,
        event,
        ...(redact(fields) as LogFields),
      };
      write(level, JSON.stringify(entry));
    };
  }

  return { info: logAt("info"), warn: logAt("warn"), error: logAt("error") };
}

export const logger = createLogger();
