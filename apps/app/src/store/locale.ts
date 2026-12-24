/**
 * 界面语言设置（本地持久化）。UI 通过 @/lib/i18n 的 useLocale() 读写。
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { LocaleSetting } from '@/lib/i18n/locales';

interface LocaleState {
  /** 'system' = 跟随系统 */
  setting: LocaleSetting;
  /** 上次因切换书写方向而重载应用的时间、以及要切到的方向（防止反复重载） */
  directionReloadAt: number;
  directionReloadRtl?: boolean;
  setSetting: (s: LocaleSetting) => void;
  markDirectionReload: (rtl: boolean) => void;
}

export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      setting: 'system',
      directionReloadAt: 0,
      setSetting: (setting) => set({ setting }),
      markDirectionReload: (rtl) => set({ directionReloadAt: Date.now(), directionReloadRtl: rtl }),
    }),
    {
      name: 'mim-locale',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ setting: s.setting, directionReloadAt: s.directionReloadAt, directionReloadRtl: s.directionReloadRtl }),
    },
  ),
);

export function useLocaleHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useLocaleStore.persist.onFinishHydration(onChange),
    () => useLocaleStore.persist.hasHydrated(),
    () => false,
  );
}
