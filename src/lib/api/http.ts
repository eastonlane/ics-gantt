import { AppLogger } from '$lib/logger';
import type { Result } from '$lib/types/result';
import { fromFetchResponse, mapResult } from '$lib/utils/result';

const logger = AppLogger.defaultLogger.child('api');

export async function getContentType(
  url: string,
): Promise<Result<string | null>> {
  try {
    const resp = await fetch(url, {
      method: 'HEAD',
    });
    return mapResult(fromFetchResponse(resp), (resp) =>
      resp.headers.get('Content-Type'),
    );
  } catch (err) {
    logger.error('failed to get content type', err);
    return { ok: false };
  }
}

export async function getCalendarContent(url: string): Promise<Uint8Array> {
  const resp = await fetch(url);
  const buf = await resp.arrayBuffer();
  return new Uint8Array(buf);
}
