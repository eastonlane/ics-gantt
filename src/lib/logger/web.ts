import type { LoggerAdapter } from './types';

export function createConsoleAdapter(): LoggerAdapter {
  return ({ level, message, scope, data, error }) => {
    const prefix = scope ? `[${scope}] ` : '';
    const fn =
      level === 'error' || level === 'warn' ? console[level] : console.log;
    fn(`${prefix}${message}`, ...[data, error].filter(Boolean));
  };
}
