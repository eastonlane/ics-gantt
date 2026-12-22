import { ErrorKey } from '$lib/components/constants/ipc-response';
import type { IpcResponse } from '$lib/types/ipc-reponse';
import type { Result } from '$lib/types/result';

export function mapResult<T, U>(
  result: Result<T>,
  f: (val: T) => U,
): Result<U> {
  if (!result.ok) {
    return result;
  }
  return {
    ...result,
    data: f(result.data),
  };
}

export function fromIpcResponse<T>(resp: IpcResponse<T>): Result<T> {
  if (resp.ok) {
    return {
      ok: true,
      data: resp.data,
    };
  }
  switch (resp?.error?.kind) {
    case 'business':
      return {
        ok: false,
        err: {
          code: resp.error.key,
          msg: resp.error.msg,
        },
      };
    case 'unexpected':
      return {
        ok: false,
        err: {
          code: ErrorKey.Unexpected,
          msg: resp.error.msg,
        },
      };
    default:
      return {
        ok: false,
      };
  }
}

export function throwErrCodeIfAny<T>(
  result: Result<T>,
): result is Result<T> & { ok: true } {
  if (!result.ok) {
    if (result.err?.code == ErrorKey.Unexpected) {
      throw result.err.code;
    }
    throw result.err?.code ?? result.err?.msg;
  }
  return true;
}

export function voidOkResult(): Result<void> {
  return {
    ok: true,
    data: undefined,
  };
}
export function okResult<T>(data: T): Result<T> {
  return {
    ok: true,
    data,
  };
}
