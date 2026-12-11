import { toast } from 'svelte-sonner';

export async function toastPromiseAsync<T>(
  promise: () => Promise<T>,
  promiseData: {
    success?: string;
    loading?: string;
  },
): Promise<T> {
  const toastId = promiseData.loading && toast.loading(promiseData.loading);
  try {
    const result = await promise();
    if (promiseData.success) {
      toast.success(promiseData.success);
    }
    return result;
  } finally {
    if (toastId != undefined) {
      toast.dismiss(toastId);
    }
  }
}
