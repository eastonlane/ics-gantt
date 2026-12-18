export type IpcError =
  { kind: 'unexpected'; key: string } | { kind: 'business'; key: string };

export type IpcResponse<T> =
  | {
      ok: true;
      data: T;
    }
  | {
      ok: false;
      error?: IpcError;
    };

export const ErrorKeyInvalidUrl = 'invalidUrl';
