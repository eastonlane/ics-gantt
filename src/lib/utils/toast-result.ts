import { ErrorKey } from '$lib/constants/ipc-response';
import { AppLogger, type Logger } from '$lib/logger';
import { toast } from 'svelte-sonner';
import { translateErrorKey } from './toast-i18n';

export function handleErrorWithToast(
  logMsg: string,
  err: unknown,
  logger?: Logger,
) {
  if (typeof err === 'string') {
    toast.error(translateErrorKey(err));
  } else {
    (logger ?? AppLogger.defaultLogger).error(logMsg, err);
    toast.error(ErrorKey.Unexpected);
  }
}
