import "server-only";

export type LogLevel = "info" | "warn" | "error";
export type LogFields = Record<string, unknown>;

export type Logger = Record<
  LogLevel,
  (event: string, fields?: LogFields) => void
>;

/**
 * Describes an error for the logs.
 * @param error The error.
 * @returns Its name, message, digest and stack.
 */
function describeError(error: Error): LogFields {
  const digest = "digest" in error ? String(error.digest) : undefined;
  return {
    name: error.name,
    message: error.message,
    digest,
    stack: error.stack,
  };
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
 * Creates a logger that writes one JSON line per event.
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
      const entry = { time: clock().toISOString(), level, event, ...fields };
      const line = JSON.stringify(entry, (_key, value) =>
        value instanceof Error ? describeError(value) : value,
      );
      write(level, line);
    };
  }

  return { info: logAt("info"), warn: logAt("warn"), error: logAt("error") };
}

export const logger = createLogger();
