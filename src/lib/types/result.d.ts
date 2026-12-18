export type Result<T> =
  { ok: true; data: T } | { ok: false; err?: { code?: string; msg?: string } };
