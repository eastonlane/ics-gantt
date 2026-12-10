import { getCurrentEnv } from '$lib/env';
import * as uuidTauri from '@marrionesa/plugin-uuid';
import * as uuidWeb from 'uuid';

export async function newModelId(): Promise<string> {
  switch (getCurrentEnv()) {
    case 'tauri':
      return await uuidTauri.v7();
    case 'web':
      return uuidWeb.v7();
  }
}
