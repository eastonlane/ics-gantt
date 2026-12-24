import { toast } from 'svelte-sonner';

const DEFAULT_TOAST_AUTOCLOSE_DELAY = 4000;

export async function toastPromiseAsync<T>(
  promise: () => Promise<T>,
  {
    success: successCfg,
    loading: loadingCfg,
    autoCloseDealyInMs = DEFAULT_TOAST_AUTOCLOSE_DELAY,
  }: {
    success?: string;
    loading?: string;
    autoCloseDealyInMs?: number;
  },
): Promise<T> {
  let dismissed = false;
  const toastId =
    loadingCfg &&
    toast.loading(loadingCfg, {
      duration: Infinity,
    });
  try {
    const result = await promise();
    if (successCfg) {
      dismissed = true;
      toast.success(successCfg, { id: toastId, duration: autoCloseDealyInMs });
    }
    return result;
  } finally {
    if (!dismissed && toastId != undefined) {
      toast.dismiss(toastId);
    }
  }
}

export function toastSilentPromise(
  promise: () => Promise<any>,
  {
    loading: loadingCfg,
    loadingThresholdInMs = 300,
    success: successCfg,
    successThresholdInMs = 1000,
    error: errorCfg,
    autoCloseDealyInMs = DEFAULT_TOAST_AUTOCLOSE_DELAY,
  }: {
    loading?: string;
    loadingThresholdInMs?: number;
    success?: string;
    successThresholdInMs?: number;
    error?: string;
    autoCloseDealyInMs?: number;
  },
) {
  new Promise(async () => {
    let loadingToastId: ReturnType<typeof toast.loading> | undefined =
      undefined;
    let dismissed = false;
    let accomplished = false;
    try {
      if (loadingCfg) {
        new Promise((x) => setTimeout(x, loadingThresholdInMs)).then(() => {
          if (accomplished) {
            return;
          }
          loadingToastId = toast.loading(loadingCfg, {
            duration: Infinity,
          });
        });
      }
      const start = new Date().getTime();
      await promise();
      if (new Date().getTime() - start >= successThresholdInMs && successCfg) {
        dismissed = true;
        toast.success(successCfg, {
          id: loadingToastId,
          duration: autoCloseDealyInMs,
        });
      }
    } catch {
      if (errorCfg) {
        dismissed = true;
        toast.error(errorCfg, {
          id: loadingToastId,
          duration: autoCloseDealyInMs,
        });
      }
    } finally {
      accomplished = true;
      if (!dismissed && loadingToastId !== undefined) {
        toast.dismiss(loadingToastId);
      }
    }
  });
}
