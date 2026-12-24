/**
 * 命盘档案（本地持久化）。UI 侧只通过 hooks 读写，不要改存储结构。
 *
 * 只保存用户输入（BirthInput），命盘每次打开时用 @mim/bazi-core 重新计算：
 * 计算是纯函数、毫秒级，这样算法升级后老档案自动用新算法。
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { BirthInput } from '@mim/bazi-core';
import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { useAiCacheStore } from './ai';
import { purgeLotDraws } from './lotDraws';

export interface Profile {
  id: string;
  createdAt: number;
  updatedAt: number;
  input: BirthInput;
}

export interface Settings {
  /** 新建档案时的默认子时规则 */
  ziHourMode: 'split' | 'whole';
  /** 新建档案时默认是否按真太阳时 */
  useTrueSolarTime: boolean;
}

interface ProfilesState {
  profiles: Profile[];
  /** "我自己"的档案 id，每日运势默认用它 */
  selfId: string | null;
  settings: Settings;
  /** 新建档案，返回 id；第一个档案自动设为"我" */
  addProfile: (input: BirthInput) => string;
  updateProfile: (id: string, input: BirthInput) => void;
  removeProfile: (id: string) => void;
  setSelf: (id: string | null) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  /** 清空全部档案（设置页用） */
  clearAll: () => void;
  /** 用合并好的档案列表整体替换（备份恢复用，见 lib/backup.ts） */
  replaceProfiles: (profiles: Profile[], selfId: string | null) => void;
}

/** 出生信息（不含名字）：只改名字不影响命盘，不用清掉问命对话 */
function birthKey(input: BirthInput): string {
  return JSON.stringify({ ...input, name: undefined });
}

function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export const useProfilesStore = create<ProfilesState>()(
  persist(
    (set, get) => ({
      profiles: [],
      selfId: null,
      settings: { ziHourMode: 'split', useTrueSolarTime: true },
      addProfile: (input) => {
        const id = newId();
        const now = Date.now();
        set((s) => ({
          profiles: [{ id, createdAt: now, updatedAt: now, input }, ...s.profiles],
          selfId: s.selfId ?? id,
        }));
        return id;
      },
      updateProfile: (id, input) => {
        // 出生信息变了，旧的问命对话是按旧命盘聊的，清掉（详批缓存按出生信息区分，不用清）
        const old = get().profiles.find((p) => p.id === id);
        if (old && birthKey(old.input) !== birthKey(input)) useAiCacheStore.getState().clearChat(id);
        set((s) => ({
          profiles: s.profiles.map((p) => (p.id === id ? { ...p, input, updatedAt: Date.now() } : p)),
        }));
      },
      removeProfile: (id) => {
        useAiCacheStore.getState().purgeProfile(id);
        void purgeLotDraws(id);
        set((s) => {
          const profiles = s.profiles.filter((p) => p.id !== id);
          return { profiles, selfId: s.selfId === id ? (profiles[0]?.id ?? null) : s.selfId };
        });
      },
      setSelf: (id) => set({ selfId: id }),
      updateSettings: (patch) => set({ settings: { ...get().settings, ...patch } }),
      clearAll: () => {
        useAiCacheStore.getState().clearAll();
        void purgeLotDraws();
        set({ profiles: [], selfId: null });
      },
      replaceProfiles: (profiles, selfId) => {
        const before = new Map(get().profiles.map((p) => [p.id, birthKey(p.input)]));
        for (const p of profiles) {
          const old = before.get(p.id);
          if (old !== undefined && old !== birthKey(p.input)) useAiCacheStore.getState().clearChat(p.id);
        }
        set({ profiles, selfId });
      },
    }),
    {
      name: 'mim-profiles',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

/** persist 是否已从存储恢复（首屏可据此显示 loading，避免闪一下"暂无档案"） */
export function useProfilesHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useProfilesStore.persist.onFinishHydration(onChange),
    () => useProfilesStore.persist.hasHydrated(),
    () => false,
  );
}
