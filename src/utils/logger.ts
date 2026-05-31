const LOG_LEVELS = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
} as const;

type LogLevel = keyof typeof LOG_LEVELS;

function getLogLevel(): LogLevel {
  const nodeEnv = process.env.NODE_ENV;
  if (nodeEnv === "production") return "info";
  return "debug";
}

function formatTimestamp(): string {
  return new Date().toISOString();
}

function log(level: LogLevel, ...args: unknown[]) {
  if (LOG_LEVELS[level] < LOG_LEVELS[getLogLevel()]) return;

  const prefix = `[${formatTimestamp()}] [${level.toUpperCase()}]`;

  switch (level) {
    case "error":
      console.error(prefix, ...args);
      break;
    case "warn":
      console.warn(prefix, ...args);
      break;
    case "debug":
      console.debug(prefix, ...args);
      break;
    default:
      console.log(prefix, ...args);
  }
}

export const logger = {
  debug: (...args: unknown[]) => log("debug", ...args),
  info: (...args: unknown[]) => log("info", ...args),
  warn: (...args: unknown[]) => log("warn", ...args),
  error: (...args: unknown[]) => log("error", ...args),
};
