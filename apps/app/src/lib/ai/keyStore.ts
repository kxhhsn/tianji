/**
 * API Key 存储。
 * 原生端：expo-secure-store（Android Keystore / iOS Keychain 加密）
 * Web 端：浏览器没有安全的加密存储，按用户选择：
 *   - 记住（默认）：localStorage，未加密，只在当前浏览器
 *   - 不记住：sessionStorage，关闭标签页即清除
 */
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const keyName = (providerId: string) => `mim_ai_key_${providerId.replace(/[^a-zA-Z0-9_.-]/g, '_')}`;
const isWeb = Platform.OS === 'web';

export async function getApiKey(providerId: string): Promise<string> {
  try {
    if (isWeb) {
      const name = keyName(providerId);
      return globalThis.localStorage?.getItem(name) ?? globalThis.sessionStorage?.getItem(name) ?? '';
    }
    return (await SecureStore.getItemAsync(keyName(providerId))) ?? '';
  } catch {
    return '';
  }
}

/** 保存 Key；空字符串表示删除。remember 只对网页版有效 */
export async function setApiKey(providerId: string, key: string, remember = true): Promise<void> {
  const v = key.trim();
  const name = keyName(providerId);
  if (isWeb) {
    try {
      globalThis.localStorage?.removeItem(name);
      globalThis.sessionStorage?.removeItem(name);
      if (v) (remember ? globalThis.localStorage : globalThis.sessionStorage)?.setItem(name, v);
    } catch {
      // 隐私模式等禁用存储时忽略：Key 仍在内存里，本次可用
    }
    return;
  }
  if (v) await SecureStore.setItemAsync(name, v);
  else await SecureStore.deleteItemAsync(name);
}

/** 用于界面展示：sk-ab…xy12 */
export function maskKey(key: string): string {
  const k = key.trim();
  if (k.length <= 10) return k ? '••••••' : '';
  return `${k.slice(0, 5)}…${k.slice(-4)}`;
}
