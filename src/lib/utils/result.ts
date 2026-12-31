import { ErrorKey } from '$lib/constants/ipc-response';
import { AppLogger, type Logger, type LogLevel } from '$lib/logger';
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

export function fromFetchResponse(resp: Response): Result<Response> {
  if (resp.status >= 400 && resp.status < 600) {
    return {
      ok: false,
      err: {
        code: resp.status > 500 ? ErrorKey.Http_5xx : ErrorKey.Http_4xx,
        msg: `${resp.status}(${resp.statusText}) from [${resp.url}]`,
      },
    };
  }
  return okResult(resp);
}

export function throwErrCodeIfAny<T>(
  result: Result<T>,
  logger?: Logger,
): asserts result is Result<T> & { ok: true } {
  if (!result.ok) {
    (logger ?? AppLogger.defaultLogger).log(
      logLevelForErrKey(result.err?.code),
      'unwrap error from result',
      result.err?.code,
      result.err,
    );
    if (result.err?.code == ErrorKey.Unexpected) {
      throw result.err.code;
    }
    throw result.err?.code ?? result.err?.msg;
  }
}

/**
 * @param errKey refers to {@link ErrorKey}
 */
export function logLevelForErrKey(errKey?: string): LogLevel {
  switch (errKey) {
    case ErrorKey.InvalidURL:
    case ErrorKey.InvalidICS:
    case ErrorKey.InvalidPath:
    case ErrorKey.NotFound:
      return 'debug';
    case ErrorKey.Unexpected:
    case ErrorKey.Http_5xx:
      return 'error';
    case ErrorKey.InvalidParamter:
    case ErrorKey.Http_4xx:
    case ErrorKey.Http:
    default:
      return 'warn';
  }
}

export function okResult<T>(data: T): Result<T> {
  return {
    ok: true,
    data,
  };
}
