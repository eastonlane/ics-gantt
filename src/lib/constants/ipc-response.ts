import { logLevelForErrKey } from '$lib/utils/result';
import { translateErrorKey } from '$lib/utils/toast-i18n';
/**
 * Error keys.
 * Remember to write the translation mapping in {@link translateErrorKey}
 * and suggest log level in {@link logLevelForErrKey}
 */
export const ErrorKey = {
  InvalidURL: 'invalidURL',
  InvalidICS: 'invalidICS',
  InvalidPath: 'invalidPath',
  InvalidParamter: 'invalidParamter',
  NotFound: 'notFound',
  Unexpected: 'unexpected',

  // Web side only
  Http: 'http',
  Http_4xx: 'http_4xx',
  Http_5xx: 'http_5xx',
};
