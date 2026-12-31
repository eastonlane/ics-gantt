import { ErrorKey } from '$lib/constants/ipc-response';
import i18n from '$lib/i18n';
import { get } from 'svelte/store';

export function toToastErr(err: unknown): string {
  if (typeof err === 'string') {
    return translateErrorKey(err);
  }
  return get(i18n).t('error.unexpected');
}

/**
 *
 * @param err the error key value define in {@link ErrorKey}
 * @returns the translated error literal
 */
export function translateErrorKey(err: string): string {
  switch (err) {
    case ErrorKey.Unexpected:
      return get(i18n).t('error.unexpected');
    case ErrorKey.InvalidParamter:
      return get(i18n).t('error.invalidParamter');
    case ErrorKey.InvalidURL:
      return get(i18n).t('calendar.add.error.invalidURL');
    case ErrorKey.InvalidICS:
      return get(i18n).t('calendar.add.error.invalidICS');
    case ErrorKey.Http:
      return get(i18n).t('error.http');
    case ErrorKey.Http_4xx:
      return get(i18n).t('error.http_4xx');
    case ErrorKey.Http_5xx:
      return get(i18n).t('error.http_5xx');
  }
  return err;
}
