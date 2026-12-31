import * as log from '@tauri-apps/plugin-log';
import type { LoggerAdapter, LogRecord } from './types';

export async function createTauriAdapter(): Promise<LoggerAdapter | null> {
  try {
    return ({ level, message, scope, error, data }: LogRecord) => {
      const prefix = scope ? `[${scope}] ` : '';
      const msg = [
        message,
        data !== undefined ? JSON.stringify(data) : '',
        error?.stack ?? error?.message,
      ]
        .filter(Boolean)
        .join(' ');
      log[level](`${prefix}${msg}`);
    };
  } catch {
    return null;
  }
}
