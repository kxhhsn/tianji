/**
 * AI 设置与 AI 结果缓存。UI 只通过 @/lib/ai 的 hooks 使用。
 *
 * - 平台/模型/接口地址：AsyncStorage 持久化
 * - API Key：不进这里的持久化，单独存 SecureStore / 浏览器存储（见 lib/ai/keyStore.ts），启动后加载到内存
 * - 解读/对话结果：AsyncStorage 持久化，避免重复消耗额度
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { getApiKey, setApiKey } from '@/lib/ai/keyStore';
import { AI_PROVIDERS } from '@/lib/ai/providers';

interface AiSettingsState {
  /** 当前使用的平台 */
  activeProviderId: string | null;
  /** 每个平台选择的模型 */
  models: Record<string, string>;
  /** 每个平台覆盖的接口地址（自定义平台必填） */
  baseURLs: Record<string, string>;
  /** 内存中的 Key（不持久化到 AsyncStorage） */
  keys: Record<string, string>;
  keysLoaded: boolean;
  /** 网页版是否在浏览器里记住 Key（关闭则只存在本次会话） */
  webRememberKeys: boolean;
  setActiveProvider: (id: string | null) => void;
  setModel: (providerId: string, model: string) => void;
  setBaseURL: (providerId: string, url: string) => void;
  setKey: (providerId: string, key: string) => Promise<void>;
  loadKeys: () => Promise<void>;
  setWebRememberKeys: (remember: boolean) => Promise<void>;
  /** 删除全部 Key 与平台设置（「我的 → 清除 AI 设置与 Key」） */
  clearAllKeys: () => Promise<void>;
}

export const useAiSettingsStore = create<AiSettingsState>()(
  persist(
    (set, get) => ({
      activeProviderId: null,
      models: {},
      baseURLs: {},
      keys: {},
      keysLoaded: false,
      webRememberKeys: true,
      setActiveProvider: (id) => set({ activeProviderId: id }),
      setModel: (providerId, model) => set((s) => ({ models: { ...s.models, [providerId]: model.trim() } })),
      setBaseURL: (providerId, url) => set((s) => ({ baseURLs: { ...s.baseURLs, [providerId]: url.trim() } })),
      setKey: async (providerId, key) => {
        await setApiKey(providerId, key, get().webRememberKeys);
        set((s) => ({ keys: { ...s.keys, [providerId]: key.trim() } }));
      },
      loadKeys: async () => {
        if (get().keysLoaded) return;
        const entries = await Promise.all(AI_PROVIDERS.map(async (p) => [p.id, await getApiKey(p.id)] as const));
        set({ keys: Object.fromEntries(entries.filter(([, k]) => k)), keysLoaded: true });
      },
      setWebRememberKeys: async (remember) => {
        set({ webRememberKeys: remember });
        // 已有的 Key 搬到对应的存储里
        await Promise.all(Object.entries(get().keys).map(([id, k]) => setApiKey(id, k, remember)));
      },
      clearAllKeys: async () => {
        await Promise.all(AI_PROVIDERS.map((p) => setApiKey(p.id, '')));
        set({ keys: {}, activeProviderId: null, models: {}, baseURLs: {} });
      },
    }),
    {
      name: 'mim-ai-settings',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ activeProviderId: s.activeProviderId, models: s.models, baseURLs: s.baseURLs, webRememberKeys: s.webRememberKeys }),
    },
  ),
);

export interface AiTextRecord {
  text: string;
  providerId: string;
  model: string;
  createdAt: number;
}

export interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  /** 生成失败时的错误信息（仅 assistant） */
  error?: string;
}

interface AiCacheState {
  readings: Record<string, AiTextRecord>;
  lots: Record<string, AiTextRecord>;
  chats: Record<string, ChatTurn[]>;
  saveReading: (key: string, rec: AiTextRecord) => void;
  saveLot: (key: string, rec: AiTextRecord) => void;
  appendChat: (profileId: string, turn: ChatTurn) => void;
  clearChat: (profileId: string) => void;
  /** 删除某档案的全部 AI 数据（档案被删除时调用） */
  purgeProfile: (profileId: string) => void;
  clearAll: () => void;
}

const MAX_CHAT_TURNS = 200;

export const useAiCacheStore = create<AiCacheState>()(
  persist(
    (set) => ({
      readings: {},
      lots: {},
      chats: {},
      saveReading: (key, rec) => set((s) => ({ readings: { ...s.readings, [key]: rec } })),
      saveLot: (key, rec) => set((s) => ({ lots: { ...s.lots, [key]: rec } })),
      appendChat: (profileId, turn) =>
        set((s) => ({ chats: { ...s.chats, [profileId]: [...(s.chats[profileId] ?? []), turn].slice(-MAX_CHAT_TURNS) } })),
      clearChat: (profileId) =>
        set((s) => {
          const chats = { ...s.chats };
          delete chats[profileId];
          return { chats };
        }),
      purgeProfile: (profileId) =>
        set((s) => {
          const drop = (rec: Record<string, AiTextRecord>) =>
            Object.fromEntries(Object.entries(rec).filter(([k]) => !k.startsWith(`${profileId}:`)));
          const chats = { ...s.chats };
          delete chats[profileId];
          return { readings: drop(s.readings), lots: drop(s.lots), chats };
        }),
      clearAll: () => set({ readings: {}, lots: {}, chats: {} }),
    }),
    {
      name: 'mim-ai-cache',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ readings: s.readings, lots: s.lots, chats: s.chats }),
    },
  ),
);
