/** react-native、expo、expo/fetch、expo-localization、expo-secure-store 的测试替身 */
import { vi } from 'vitest';

// react-native：按手机 App 测（网页上的书写方向、Key 存放走另外的分支）
export const Platform = { OS: 'android' as string };
export const I18nManager = {
  isRTL: false,
  allowRTL: vi.fn(),
  forceRTL: vi.fn(),
};

// expo
export const reloadAppAsync = vi.fn(async () => {});

// expo/fetch：每个用例自己设定返回什么
export const fetch = vi.fn<typeof globalThis.fetch>();

// expo-localization
export const getLocales = () => [{ languageTag: 'zh-CN' }];

// expo-secure-store
export const getItemAsync = vi.fn(async () => null);
export const setItemAsync = vi.fn(async () => {});
export const deleteItemAsync = vi.fn(async () => {});
