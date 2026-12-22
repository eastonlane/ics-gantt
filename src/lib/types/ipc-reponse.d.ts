export type IpcError =
  | { kind: 'unexpected'; msg: string }
  | { kind: 'business'; key: string; msg?: string };

export type IpcResponse<T> =
  | {
      ok: true;
      data: T;
    }
  | {
      ok: false;
      error?: IpcError;
    };
