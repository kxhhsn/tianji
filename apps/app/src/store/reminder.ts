/**
 * 每日运势提醒设置。UI 通过 @/lib/reminder 的 useReminderSettings 使用。
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface ReminderState {
  enabled: boolean;
  /** 每天提醒的时间（本地时间） */
  hour: number;
  minute: number;
  /** 推送谁的运势；为空时用「我」 */
  profileId: string | null;
  setEnabled: (enabled: boolean) => void;
  setTime: (hour: number, minute: number) => void;
  setProfileId: (id: string | null) => void;
}

export const useReminderStore = create<ReminderState>()(
  persist(
    (set) => ({
      enabled: false,
      hour: 8,
      minute: 0,
      profileId: null,
      setEnabled: (enabled) => set({ enabled }),
      setTime: (hour, minute) => set({ hour, minute }),
      setProfileId: (profileId) => set({ profileId }),
    }),
    {
      name: 'mim-reminder',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ enabled: s.enabled, hour: s.hour, minute: s.minute, profileId: s.profileId }),
    },
  ),
);
