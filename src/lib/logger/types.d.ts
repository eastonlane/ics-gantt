export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export type LogRecord = {
  level: LogLevel;
  message: string;
  data?: unknown;
  error?: Error;
  scope?: string;
  time: number;
};

export type Logger = {
  log(level: LogLevel, msg: string, error?: unknown, data?: unknown): void;
  debug(msg: string, data?: unknown): void;
  info(msg: string, data?: unknown): void;
  warn(msg: string, data?: unknown): void;
  error(msg: string, error?: unknown, data?: unknown): void;
  child(scope: string): Logger;
};

export type LoggerAdapter = (record: LogRecord) => void | Promise<void>;
