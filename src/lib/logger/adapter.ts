import { getCurrentEnv } from '$lib/env';
import { createTauriAdapter } from './tauri';
import type { Logger, LoggerAdapter, LogLevel, LogRecord } from './types';
import { createConsoleAdapter } from './web';

let sink: LoggerAdapter | null = null;
const queue: LogRecord[] = [];

const dispatching: LoggerAdapter = (r) => {
  if (sink) {
    void sink(r);
    return;
  }
  queue.push(r);
  if (queue.length > 500) queue.shift();
};

export async function initLogger() {
  switch (getCurrentEnv()) {
    case 'web':
      sink = createConsoleAdapter();
      break;
    case 'tauri':
      sink = await createTauriAdapter();
      break;
  }
  if (!sink) {
    return;
  }
  for (const r of queue) void sink(r);
  queue.length = 0;
}

function createLogger(adapter: LoggerAdapter, scope?: string): Logger {
  const dispatch = (
    level: LogLevel,
    message: string,
    error?: unknown,
    data?: unknown,
  ) => {
    const record: LogRecord = {
      level,
      message,
      time: Date.now(),
      ...(scope ? { scope } : {}),
      ...(data !== undefined ? { data } : {}),
      ...(error !== undefined
        ? { error: error instanceof Error ? error : new Error(String(error)) }
        : {}),
    };
    try {
      adapter(record);
    } catch {}
  };

  return {
    log: (level, msg, error, data) => dispatch(level, msg, error, data),
    debug: (msg, data) => dispatch('debug', msg, undefined, data),
    info: (msg, data) => dispatch('info', msg, undefined, data),
    warn: (msg, data) => dispatch('warn', msg, undefined, data),
    error: (msg, error, data) => dispatch('error', msg, error, data),
    child: (next) =>
      createLogger(adapter, scope?.length ? `${scope}:${next}` : next),
  };
}

export const defaultLogger: Logger = createLogger(dispatching);
export const calendarLogger: Logger = defaultLogger.child('calendar');
export const calendarContentLogger: Logger =
  defaultLogger.child('calendar-content');
