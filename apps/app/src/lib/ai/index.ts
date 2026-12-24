/**
 * UI 使用 AI 功能的唯一入口。
 *
 * 生成任务放在模块级任务表里：用户切换页面后生成会继续，完成后写入缓存；
 * 回到页面时 hook 会重新订阅到同一个任务。
 *
 * 注意（React Compiler）：hook 返回的数据必须是不可变快照——每次进度变化都生成新对象，
 * 绝不原地修改后返回同一个对象，否则编译器的记忆化会让界面停在旧状态。
 */
import { drawDailyLot, toHant, type BirthInput } from '@mim/bazi-core';
import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { useChart, useProfile } from '@/lib/bazi';
import { t, useLocale, useT, type AppLocale } from '@/lib/i18n';
import { useToday } from '@/lib/today';
import { useAiCacheStore, useAiSettingsStore, type AiTextRecord, type ChatTurn } from '@/store/ai';
import { useProfilesStore } from '@/store/profiles';

import { AiError, listModels, streamChat, testConnection, type AiConfig, type ChatMessage } from './client';
import { buildChatSystem, buildLotMessages, buildReadingMessages, PROMPT_VERSION, SUGGESTED_QUESTIONS } from './prompts';
import { localizeProviderText } from './providerI18n';
import { AI_PROVIDERS, effectiveBaseURL, getProvider, type AiProvider } from './providers';

export { AI_PROVIDERS, effectiveBaseURL, getProvider, listModels, testConnection, AiError, SUGGESTED_QUESTIONS };
export type { AiProvider, AiConfig, ChatTurn, AiTextRecord };
export { maskKey } from './keyStore';

// ───────────────────────── 设置 ─────────────────────────

export interface AiStatus {
  /** Key 是否已从安全存储加载完成 */
  ready: boolean;
  /** 当前平台、Key、模型都已配置 */
  configured: boolean;
  provider?: AiProvider;
  model?: string;
  config?: AiConfig;
}

// ───────────────────────── 平台信息多语言 ─────────────────────────

/** 某语言下的平台信息（名称、介绍、使用说明等已翻译；繁體自动转换） */
export function localizeProvider(p: AiProvider, locale: AppLocale): AiProvider {
  if (locale === 'zh-Hans') return p;
  if (locale === 'zh-Hant') {
    return {
      ...p,
      name: toHant(p.name),
      description: toHant(p.description),
      note: p.note && toHant(p.note),
      keyPlaceholder: toHant(p.keyPlaceholder),
      keyUrlLabel: p.keyUrlLabel && toHant(p.keyUrlLabel),
      setup: p.setup?.map(toHant),
      baseURLPresets: p.baseURLPresets?.map((x) => ({ ...x, label: toHant(x.label), hint: toHant(x.hint) })),
      keyRoutes: p.keyRoutes?.map((x) => ({ ...x, label: toHant(x.label) })),
    };
  }
  return localizeProviderText(p, locale);
}

/**
 * 网页版去掉浏览器调不通的平台（webUnsupported：平台不允许跨域调用），以及对应的地址选项和说明步骤。
 * 在翻译之后过滤：翻译按下标对应 setup / baseURLPresets。
 */
function forCurrentPlatform(p: AiProvider): AiProvider | null {
  if (Platform.OS !== 'web') {
    return p.setupNativeSkip ? { ...p, setup: p.setup?.filter((_, i) => !p.setupNativeSkip?.includes(i)) } : p;
  }
  if (p.webUnsupported) return null;
  // 说明里的 {origin} 换成本站网址（Ollama 的 OLLAMA_ORIGINS 只放行这个网站）
  const origin = globalThis.location?.origin ?? '';
  if (p.setup?.some((x) => x.includes('{origin}'))) p = { ...p, setup: p.setup.map((x) => x.replaceAll('{origin}', origin)) };
  if (!p.setupWebSkip && !p.baseURLPresets?.some((x) => x.webUnsupported)) return p;
  return {
    ...p,
    setup: p.setup?.filter((_, i) => !p.setupWebSkip?.includes(i)),
    baseURLPresets: p.baseURLPresets?.filter((x) => !x.webUnsupported),
  };
}

/** 当前语言的平台列表（设置页用它代替 AI_PROVIDERS；网页版不含浏览器调不通的平台） */
export function useAiProviders(): AiProvider[] {
  const { locale } = useLocale();
  return useMemo(
    () => AI_PROVIDERS.map((p) => forCurrentPlatform(localizeProvider(p, locale))).filter((p): p is AiProvider => p !== null),
    [locale],
  );
}

export interface ProviderGroup {
  region: AiProvider['region'];
  title: string;
  footer: string;
}

/** 平台列表分组（设置页按这个顺序分节显示），文字随语言 */
export function useProviderGroups(): ProviderGroup[] {
  const tr = useT();
  return useMemo(
    () => [
      { region: 'cn', title: tr('ai.group.cn'), footer: tr('ai.group.cnFooter') },
      { region: 'local', title: tr('ai.group.local'), footer: tr('ai.group.localFooter') },
      { region: 'global', title: tr('ai.group.global'), footer: tr('ai.group.globalFooter') },
    ],
    [tr],
  );
}

/** 当前 AI 配置状态。页面据此决定显示「去设置」还是「生成」按钮（provider 已按当前语言翻译） */
export function useAiStatus(): AiStatus {
  const { activeProviderId, models, baseURLs, keys, keysLoaded, loadKeys } = useAiSettingsStore();
  const { locale } = useLocale();
  useEffect(() => {
    if (!keysLoaded) void loadKeys();
  }, [keysLoaded, loadKeys]);
  return useMemo(() => {
    const raw = activeProviderId ? getProvider(activeProviderId) : undefined;
    const provider = raw ? localizeProvider(raw, locale) : undefined;
    if (!provider) return { ready: keysLoaded, configured: false };
    const model = models[provider.id] || provider.defaultModel;
    const apiKey = keys[provider.id] ?? '';
    const baseURL = baseURLs[provider.id] || provider.baseURL;
    const config: AiConfig = { providerId: provider.id, apiKey, model, baseURL };
    return { ready: keysLoaded, configured: !!((apiKey || provider.keyOptional) && model && baseURL), provider, model, config };
  }, [activeProviderId, models, baseURLs, keys, keysLoaded, locale]);
}

/** @deprecated 用 useProviderGroups()（随语言变化）。保留给旧代码 */
export const PROVIDER_GROUPS: ProviderGroup[] = [
  { region: 'cn', title: '国内平台', footer: '国内网络直接可用' },
  { region: 'local', title: '本地模型', footer: '模型跑在你自己的电脑上，免费、数据不出门' },
  { region: 'global', title: '海外平台', footer: '需要能访问海外网络' },
];

/**
 * 接口地址的提醒（不阻止保存），没有问题返回 null：
 *  - 手机上填 localhost：指的是手机自己，连不到电脑上的 Ollama
 *  - 网页版是 https 时填了局域网的 http 地址：浏览器会拦截（本机 localhost 除外）
 */
export function baseURLWarning(providerId: string, url: string): string | null {
  const u = url.trim().toLowerCase();
  if (!u) return null;
  const local = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(u);
  if (Platform.OS !== 'web' && local) {
    return t('ai.warn.localhost');
  }
  if (Platform.OS === 'web' && u.startsWith('http://') && !local && globalThis.location?.protocol === 'https:') {
    return t('ai.warn.httpsMixed');
  }
  if (providerId === 'ollama' && !u.replace(/\/+$/, '').endsWith('/v1') && /^https?:\/\/[^/]+\/./.test(u)) {
    return t('ai.warn.ollamaV1');
  }
  return null;
}

/** 设置页用：读写各平台配置 */
export function useAiSettings() {
  const s = useAiSettingsStore();
  useEffect(() => {
    if (!s.keysLoaded) void s.loadKeys();
  }, [s]);
  return {
    activeProviderId: s.activeProviderId,
    setActiveProvider: s.setActiveProvider,
    /** 某平台当前的配置（未填为空串） */
    getConfig: (providerId: string): AiConfig => {
      const p = getProvider(providerId);
      return {
        providerId,
        apiKey: s.keys[providerId] ?? '',
        model: s.models[providerId] || p?.defaultModel || '',
        baseURL: s.baseURLs[providerId] || p?.baseURL || '',
      };
    },
    setKey: s.setKey,
    setModel: s.setModel,
    setBaseURL: s.setBaseURL,
    keysLoaded: s.keysLoaded,
    /** 网页版是否在浏览器里记住 Key（原生端恒为加密保存，忽略此项） */
    webRememberKeys: s.webRememberKeys,
    setWebRememberKeys: s.setWebRememberKeys,
    clearAllKeys: s.clearAllKeys,
  };
}

// ───────────────────────── 任务表 ─────────────────────────

export type AiTaskStatus = 'idle' | 'thinking' | 'streaming' | 'done' | 'stopped' | 'error';

/**
 * 生成阶段：
 *  - connecting：请求已发出，等待平台响应
 *  - thinking：模型在推理（部分模型会先思考十几秒到一两分钟才开始输出）
 *  - writing：正在输出正文
 */
export type AiStage = 'connecting' | 'thinking' | 'writing';

/** 生成进度，仅在生成中（status 为 thinking / streaming）时有值 */
export interface AiProgress {
  stage: AiStage;
  /** 开始时间戳（ms）；UI 自己每秒刷新显示「已用时 N 秒」 */
  startedAt: number;
  /** 已输出的正文字数 */
  chars: number;
  /** 当前正在写的章节标题（取自最近一个 "## 标题"），还没出现标题时为 undefined */
  section?: string;
  /** 已出现的章节数（含正在写的） */
  sectionIndex: number;
  /** 预期章节总数；未知（如对话）为 0。可用 sectionIndex / sectionTotal 画进度条 */
  sectionTotal: number;
}

/** 给 UI 的不可变快照 */
interface TaskSnapshot {
  status: AiTaskStatus;
  text: string;
  error?: string;
  errorKind?: AiError['kind'];
  progress?: AiProgress;
}

/** 内部可变状态（只在本模块内修改，对外只暴露 snap） */
interface TaskState {
  status: AiTaskStatus;
  stage: AiStage;
  text: string;
  error?: string;
  errorKind?: AiError['kind'];
  startedAt: number;
  sectionTotal: number;
  controller: AbortController;
  snap: TaskSnapshot;
}

const tasks = new Map<string, TaskState>();
const listeners = new Map<string, Set<() => void>>();
const pending = new Set<string>();

function makeSnap(t: TaskState): TaskSnapshot {
  const busy = t.status === 'thinking' || t.status === 'streaming';
  if (!busy) return { status: t.status, text: t.text, error: t.error, errorKind: t.errorKind };
  const headings = t.text.match(/^##\s+.+$/gm) ?? [];
  const last = headings[headings.length - 1];
  return {
    status: t.status,
    text: t.text,
    progress: {
      stage: t.stage,
      startedAt: t.startedAt,
      chars: t.text.replace(/\s/g, '').length,
      section: last ? last.replace(/^##\s+/, '').trim() : undefined,
      sectionIndex: headings.length,
      sectionTotal: t.sectionTotal,
    },
  };
}

/** 刷新快照并通知订阅者；高频增量合并为每 60ms 一次 */
function notify(key: string, immediate = false) {
  const fire = () => {
    pending.delete(key);
    const t = tasks.get(key);
    if (t) t.snap = makeSnap(t);
    listeners.get(key)?.forEach((l) => l());
  };
  if (immediate) return fire();
  if (pending.has(key)) return;
  pending.add(key);
  setTimeout(fire, 60);
}

function subscribe(key: string, cb: () => void) {
  let set = listeners.get(key);
  if (!set) listeners.set(key, (set = new Set()));
  set.add(cb);
  return () => {
    set!.delete(cb);
  };
}

/** 订阅某个任务的不可变快照；任务不存在时为 undefined */
function useTask(key: string | undefined): TaskSnapshot | undefined {
  const sub = useCallback((cb: () => void) => (key ? subscribe(key, cb) : () => {}), [key]);
  const get = useCallback(() => (key ? tasks.get(key)?.snap : undefined), [key]);
  return useSyncExternalStore(sub, get, get);
}

function isBusy(key: string | undefined): boolean {
  const t = key ? tasks.get(key) : undefined;
  return !!t && (t.status === 'thinking' || t.status === 'streaming');
}

function setErrorTask(key: string, error: string, errorKind: AiError['kind']) {
  const t: TaskState = {
    status: 'error', stage: 'connecting', text: '', error, errorKind,
    startedAt: Date.now(), sectionTotal: 0, controller: new AbortController(),
    snap: { status: 'error', text: '' },
  };
  tasks.set(key, t);
  notify(key, true);
}


function runTask(
  key: string,
  config: AiConfig,
  messages: ChatMessage[],
  onDone: (text: string) => void,
  opts: { sectionTotal?: number; maxTokens?: number } = {},
) {
  tasks.get(key)?.controller.abort();
  const task: TaskState = {
    status: 'thinking',
    stage: 'connecting',
    text: '',
    startedAt: Date.now(),
    sectionTotal: opts.sectionTotal ?? 0,
    controller: new AbortController(),
    snap: { status: 'thinking', text: '' },
  };
  tasks.set(key, task);
  notify(key, true); // 立即刷新，点击后界面马上进入「连接中」
  streamChat({
    config,
    messages,
    maxTokens: opts.maxTokens,
    signal: task.controller.signal,
    onReasoning: () => {
      if (task.stage === 'connecting') {
        task.stage = 'thinking';
        notify(key, true);
      }
    },
    onDelta: (t) => {
      task.text += t;
      if (task.stage !== 'writing') {
        task.stage = 'writing';
        task.status = 'streaming';
        notify(key, true);
      } else {
        notify(key);
      }
    },
  })
    .then((text) => {
      if (tasks.get(key) !== task) return;
      task.status = 'done';
      onDone(text || task.text);
      tasks.delete(key);
      notify(key, true);
    })
    .catch((e: unknown) => {
      if (tasks.get(key) !== task) return;
      const err = e instanceof AiError ? e : new AiError(String(e), 'server');
      task.status = err.kind === 'aborted' ? 'stopped' : 'error';
      task.error = err.message;
      task.errorKind = err.kind;
      notify(key, true);
    });
}

function hashInput(input: BirthInput): string {
  const s = JSON.stringify(input);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

export interface AiTextResult {
  status: AiTaskStatus;
  /** 已生成的文本（Markdown）；流式过程中不断增长 */
  text: string;
  /** 生成中的进度（阶段、已用时起点、字数、当前章节），非生成中为 undefined */
  progress?: AiProgress;
  /** 是否正在生成（此时应隐藏/禁用「生成」按钮，防止重复点击） */
  busy: boolean;
  error?: string;
  /** 'config' 表示需要先去设置页配置 AI */
  errorKind?: AiError['kind'];
  /** 已缓存结果的元信息 */
  record?: AiTextRecord;
  /** 开始生成（有缓存时直接返回缓存；生成中重复调用会被忽略） */
  start: () => void;
  /** 忽略缓存重新生成（生成中调用会被忽略） */
  regenerate: () => void;
  stop: () => void;
}

function useCachedAiText(
  key: string | undefined,
  cached: AiTextRecord | undefined,
  build: (() => ChatMessage[]) | undefined,
  save: (key: string, rec: AiTextRecord) => void,
  sectionTotal: number,
): AiTextResult {
  const status = useAiStatus();
  const task = useTask(key);

  const run = useCallback(() => {
    if (!key || !build || isBusy(key)) return;
    if (!status.configured || !status.config) return setErrorTask(key, t('ai.configHint'), 'config');
    const config = status.config;
    runTask(
      key,
      config,
      build(),
      (text) => save(key, { text, providerId: config.providerId, model: config.model, createdAt: Date.now() }),
      { sectionTotal },
    );
  }, [key, build, status.configured, status.config, save, sectionTotal]);

  const start = useCallback(() => {
    if (cached) return;
    run();
  }, [cached, run]);

  const stop = useCallback(() => {
    if (key) tasks.get(key)?.controller.abort();
  }, [key]);

  if (task) {
    return {
      status: task.status,
      text: task.text,
      progress: task.progress,
      busy: task.status === 'thinking' || task.status === 'streaming',
      error: task.error,
      errorKind: task.errorKind,
      record: cached,
      start,
      regenerate: run,
      stop,
    };
  }
  return {
    status: cached ? 'done' : 'idle',
    text: cached?.text ?? '',
    busy: false,
    record: cached,
    start,
    regenerate: run,
    stop,
  };
}

// ───────────────────────── AI 详批 ─────────────────────────

/** 详批固定输出的章节数（与 prompts.ts 中的二级标题一致） */
const READING_SECTIONS = 8;
/** 解签固定输出的章节数 */
const LOT_SECTIONS = 3;

/** 缓存键里的语言后缀：简体沿用老键（老缓存继续有效），其他语言各存一份 */
function langSuffix(locale: AppLocale): string {
  return locale === 'zh-Hans' ? '' : `:${locale}`;
}

/**
 * 生成结束时档案是否还在、出生信息是否没变：
 * 生成过程中档案被删除 / 清空 / 修改时，不再把结果写回缓存（否则清空后又冒出来）
 */
function isProfileCurrent(profileId: string, inputHash: string, hash: (input: BirthInput) => string = hashInput): boolean {
  const p = useProfilesStore.getState().profiles.find((x) => x.id === profileId);
  return !!p && hash(p.input) === inputHash;
}

/** 只看出生信息（不含名字）：问命对话只在出生信息变化时作废，和 store/profiles.ts 一致 */
const hashBirth = (input: BirthInput) => hashInput({ ...input, name: undefined });

/**
 * 某档案的 AI 详批。结果按「档案 + 生辰输入 + 提示词版本 + 年份 + 语言」缓存：
 * 详批里有「当前大运」「近年流年」，跨年后要重新生成。
 * 1.5.1 之前的缓存键没有年份：同一年里生成的仍然有效。
 */
export function useAiReading(profileId: string | undefined): AiTextResult {
  const profile = useProfile(profileId);
  const chart = useChart(profileId);
  const { locale } = useLocale();
  const year = useToday().getFullYear();
  const hash = profile ? hashInput(profile.input) : '';
  const base = profile ? `${profile.id}:${hash}:v${PROMPT_VERSION}` : undefined;
  const key = base ? `${base}:y${year}${langSuffix(locale)}` : undefined;
  const legacyKey = base ? `${base}${langSuffix(locale)}` : undefined;
  const cached = useAiCacheStore((s) => {
    if (!key || !legacyKey) return undefined;
    const legacy = usable(s.readings[legacyKey]);
    return usable(s.readings[key]) ?? (legacy && new Date(legacy.createdAt).getFullYear() === year ? legacy : undefined);
  });
  const saveReading = useAiCacheStore((s) => s.saveReading);
  const save = useCallback(
    (k: string, rec: AiTextRecord) => {
      if (profileId && isProfileCurrent(profileId, hash)) saveReading(k, rec);
    },
    [profileId, hash, saveReading],
  );
  const build = useMemo(
    () => (chart?.status === 'ok' ? () => buildReadingMessages(chart.chart, new Date(), locale) : undefined),
    [chart, locale],
  );
  return useCachedAiText(key, cached, build, save, READING_SECTIONS);
}

// ───────────────────────── AI 解签 ─────────────────────────

/** 某档案某天灵签的 AI 解签（date 默认今天） */
export function useAiLotReading(profileId: string | undefined, date?: Date): AiTextResult {
  const profile = useProfile(profileId);
  const chart = useChart(profileId);
  const today = useToday();
  const day = date ?? today;
  const dayKey = day.toDateString();
  const lot = useMemo(
    () => (chart?.status === 'ok' ? drawDailyLot(chart.chart, day) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chart, dayKey],
  );
  const { locale } = useLocale();
  const hash = profile ? hashInput(profile.input) : '';
  const key = profile && lot ? `${profile.id}:${lot.date}:${hash}:v${PROMPT_VERSION}${langSuffix(locale)}` : undefined;
  const cached = useAiCacheStore((s) => (key ? usable(s.lots[key]) : undefined));
  const saveLot = useAiCacheStore((s) => s.saveLot);
  const save = useCallback(
    (k: string, rec: AiTextRecord) => {
      if (profileId && isProfileCurrent(profileId, hash)) saveLot(k, rec);
    },
    [profileId, hash, saveLot],
  );
  const build = useMemo(
    () => (chart?.status === 'ok' && lot ? () => buildLotMessages(chart.chart, lot, new Date(), locale) : undefined),
    [chart, lot, locale],
  );
  return useCachedAiText(key, cached, build, save, LOT_SECTIONS);
}

// ───────────────────────── AI 问命对话 ─────────────────────────

export interface AiChat {
  /** 已完成的消息（持久化） */
  turns: ChatTurn[];
  /** 正在生成的回答（流式），无则为 undefined；progress.sectionTotal 恒为 0 */
  streaming?: { status: AiTaskStatus; text: string; progress?: AiProgress };
  /** 最近一次失败的错误 */
  error?: string;
  errorKind?: AiError['kind'];
  /** 生成中：输入框可以继续打字，但发送按钮应变成「停止」 */
  busy: boolean;
  send: (text: string) => void;
  stop: () => void;
  clear: () => void;
  suggestions: string[];
}

const CHAT_HISTORY_LIMIT = 20;

export function useAiChat(profileId: string | undefined): AiChat {
  const status = useAiStatus();
  const chart = useChart(profileId);
  const saved = useAiCacheStore((s) => (profileId ? s.chats[profileId] : undefined)) ?? EMPTY_TURNS;
  // 同 usable()：以前存下的空回答不显示，也不能当历史发给平台（有的平台遇到空消息会报错）
  const turns = useMemo(() => saved.filter((x) => x.content.trim()), [saved]);
  const appendChat = useAiCacheStore((s) => s.appendChat);
  const clearChat = useAiCacheStore((s) => s.clearChat);
  const key = profileId ? `chat:${profileId}` : undefined;
  const task = useTask(key);
  const busy = task?.status === 'thinking' || task?.status === 'streaming';
  const { locale } = useLocale();
  const tr = useT();
  const suggestions = useMemo(
    () => (['ai.q1', 'ai.q2', 'ai.q3', 'ai.q4', 'ai.q5', 'ai.q6', 'ai.q7', 'ai.q8'] as const).map((k) => tr(k)),
    [tr],
  );

  const send = useCallback(
    (text: string) => {
      const q = text.trim();
      if (!q || !profileId || !key || isBusy(key) || chart?.status !== 'ok') return;
      if (!status.configured || !status.config) return setErrorTask(key, t('ai.configHint'), 'config');
      const userTurn: ChatTurn = { id: newId(), role: 'user', content: q, createdAt: Date.now() };
      appendChat(profileId, userTurn);
      const history = [...turns, userTurn]
        .filter((x) => !x.error)
        .slice(-CHAT_HISTORY_LIMIT)
        .map((x) => ({ role: x.role, content: x.content }) as ChatMessage);
      const config = status.config;
      const current = useProfilesStore.getState().profiles.find((x) => x.id === profileId);
      const hash = current ? hashBirth(current.input) : '';
      runTask(key, config, [buildChatSystem(chart.chart, new Date(), locale), ...history], (answer) => {
        // 生成过程中档案被删除或改了出生信息（对话已清空），不再把旧命盘的回答写回去
        if (!isProfileCurrent(profileId, hash, hashBirth)) return;
        appendChat(profileId, { id: newId(), role: 'assistant', content: answer, createdAt: Date.now() });
      });
    },
    [profileId, key, chart, status.configured, status.config, turns, appendChat, locale],
  );

  // 停止时保留已生成的部分回答
  const stop = useCallback(() => {
    if (!key || !profileId) return;
    const running = tasks.get(key);
    if (!running) return;
    running.controller.abort();
    if (running.text) {
      appendChat(profileId, { id: newId(), role: 'assistant', content: `${running.text}\n\n${t('ai.stopped')}`, createdAt: Date.now() });
    }
    tasks.delete(key);
    notify(key, true);
  }, [key, profileId, appendChat]);

  const clear = useCallback(() => {
    if (!profileId || !key) return;
    tasks.get(key)?.controller.abort();
    tasks.delete(key);
    clearChat(profileId);
    notify(key, true);
  }, [profileId, key, clearChat]);

  return {
    turns,
    streaming: busy && task ? { status: task.status, text: task.text, progress: task.progress } : undefined,
    error: task?.status === 'error' ? task.error : undefined,
    errorKind: task?.status === 'error' ? task.errorKind : undefined,
    busy,
    send,
    stop,
    clear,
    suggestions,
  };
}

const EMPTY_TURNS: ChatTurn[] = [];

/** 1.5.3 之前，平台返回空内容时也会存成一条记录：当作没有生成过，让用户可以重新生成 */
const usable = (r: AiTextRecord | undefined) => (r?.text.trim() ? r : undefined);

function newId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}
