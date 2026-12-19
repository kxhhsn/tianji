/**
 * API Key 存储。
 * 原生端：expo-secure-store（Android Keystore / iOS Keychain 加密）
 * Web 端：localStorage（仅保存在当前浏览器）
 */
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const keyName = (providerId: string) => `mim_ai_key_${providerId.replace(/[^a-zA-Z0-9_.-]/g, '_')}`;

export async function getApiKey(providerId: string): Promise<string> {
  try {
    if (Platform.OS === 'web') return globalThis.localStorage?.getItem(keyName(providerId)) ?? '';
    return (await SecureStore.getItemAsync(keyName(providerId))) ?? '';
  } catch {
    return '';
  }
}

export async function setApiKey(providerId: string, key: string): Promise<void> {
  const v = key.trim();
  if (Platform.OS === 'web') {
    if (v) globalThis.localStorage?.setItem(keyName(providerId), v);
    else globalThis.localStorage?.removeItem(keyName(providerId));
    return;
  }
  if (v) await SecureStore.setItemAsync(keyName(providerId), v);
  else await SecureStore.deleteItemAsync(keyName(providerId));
}

/** 用于界面展示：sk-ab…xy12 */
export function maskKey(key: string): string {
  const k = key.trim();
  if (k.length <= 10) return k ? '••••••' : '';
  return `${k.slice(0, 5)}…${k.slice(-4)}`;
}
