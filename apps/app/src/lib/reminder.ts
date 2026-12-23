/**
 * 每日运势提醒（本地通知，不需要推送服务）。
 *
 * 做法：本地通知在触发时不能再运行代码算运势，所以提前把未来 30 天每天的运势算好，
 * 各排一条「指定日期」的通知。每次打开 App、修改设置或档案时重新排一遍。
 * 安卓重启后系统会自动恢复已排的通知（expo-notifications 自带 RECEIVE_BOOT_COMPLETED）。
 *
 * UI 用法：
 *   const r = useReminderSettings();
 *   r.supported      // Web 为 false，显示「仅手机 App 支持」
 *   r.enabled / r.hour / r.minute / r.profileId
 *   await r.setEnabled(true)  // 会申请通知权限；返回 { ok: false, message } 表示被拒绝
 *   r.setTime(8, 30); r.setProfileId(id)
 * 根布局里调用一次 useReminderSync()。
 */
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import { useLocaleStore } from '@/store/locale';
import { useProfilesStore } from '@/store/profiles';
import { useReminderStore } from '@/store/reminder';

import { computeDaily, safeComputeChart, withContentLang } from './bazi';
import { contentLangOf, currentLocale, t, tc, termLabel } from './i18n';

export const REMINDER_SUPPORTED = Platform.OS !== 'web';

const CHANNEL_ID = 'daily-fortune';
const DAYS_AHEAD = 30;
const pad = (n: number) => String(n).padStart(2, '0');

if (REMINDER_SUPPORTED) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

async function ensureChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: t('reminder.channelName'),
      description: t('reminder.channelDesc'),
      // eslint-disable-next-line import/namespace -- 枚举经 export * 从 .types 文件导出，lint 插件解析不到，TS 正常
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

/** 申请通知权限（安卓 13+ 需要先建通知渠道才会弹窗） */
export async function requestReminderPermission(): Promise<boolean> {
  if (!REMINDER_SUPPORTED) return false;
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const res = await Notifications.requestPermissionsAsync();
  return res.granted;
}

let syncing: Promise<void> | null = null;
let pendingResync = false;

/** 按当前设置重新排未来 30 天的提醒；关闭或无权限时清空 */
export async function syncDailyReminders(): Promise<void> {
  if (!REMINDER_SUPPORTED) return;
  if (syncing) {
    pendingResync = true;
    return syncing;
  }
  // 本地存储还没读完时不动已排的通知（否则会先按默认「关闭」清空一遍）
  if (!useReminderStore.persist.hasHydrated() || !useProfilesStore.persist.hasHydrated()) return;
  syncing = (async () => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      const { enabled, hour, minute, profileId } = useReminderStore.getState();
      if (!enabled) return;
      const perm = await Notifications.getPermissionsAsync();
      if (!perm.granted) return;
      await ensureChannel();

      const { profiles, selfId } = useProfilesStore.getState();
      const profile = profiles.find((p) => p.id === (profileId ?? selfId)) ?? profiles.find((p) => p.id === selfId) ?? profiles[0];
      if (!profile) return;
      const locale = currentLocale();
      const chinese = locale === 'zh-Hans' || locale === 'zh-Hant';
      const lang = contentLangOf(locale);
      const chart = withContentLang(lang, () => safeComputeChart(profile.input));
      if (chart.status !== 'ok') return;
      const who = profile.input.name?.trim();
      // 渠道名随语言更新
      await ensureChannel();

      const now = new Date();
      for (let i = 0; i < DAYS_AHEAD; i++) {
        const fire = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, hour, minute, 0);
        if (fire.getTime() <= now.getTime() + 30_000) continue;
        const f = withContentLang(lang, () => computeDaily(chart.chart, fire));
        const date = `${fire.getFullYear()}-${pad(fire.getMonth() + 1)}-${pad(fire.getDate())}`;
        const yi = f.almanac.yi.filter((x) => x !== '馀事勿取' && x !== 'Nothing else').slice(0, 3);
        // 只提前排 30 天：最后一条提醒用户打开 App 续上，免得悄悄停掉。
        // 放在正文最前面：通知折叠时只显示第一行，放后面看不到
        const renew = i === DAYS_AHEAD - 1 ? `${t('reminder.renewHint')} ` : '';
        await Notifications.scheduleNotificationAsync({
          content: {
            title: t('reminder.title', { who: who ? `${who} · ` : '', level: chinese ? tc(f.level, locale) : (termLabel(locale, f.level) ?? f.level), score: f.score }),
            // 运势正文来自核心库：中文、英文界面直接用；法西俄阿的内容是英文，通知里给一句本语言的通用提示
            body:
              renew +
              (chinese
                ? tc(`${f.summary}${yi.length ? ` 宜：${yi.join('、')}` : ''}`, locale)
                : locale === 'en'
                  ? `${f.summary}${yi.length ? ` Good for: ${yi.join(', ').toLowerCase()}.` : ''}`
                  : t('reminder.bodyGeneric')),
            data: { url: `/daily?profileId=${profile.id}&date=${date}` },
          },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: fire, channelId: CHANNEL_ID },
        });
      }
    } catch (e) {
      console.warn('[reminder] 排提醒失败', e);
    } finally {
      syncing = null;
      if (pendingResync) {
        pendingResync = false;
        void syncDailyReminders();
      }
    }
  })();
  return syncing;
}

export interface ReminderSettings {
  supported: boolean;
  enabled: boolean;
  hour: number;
  minute: number;
  profileId: string | null;
  /** 打开时会申请权限；被拒绝返回 { ok: false, message } */
  setEnabled: (enabled: boolean) => Promise<{ ok: boolean; message?: string }>;
  setTime: (hour: number, minute: number) => void;
  setProfileId: (id: string | null) => void;
}

export function useReminderSettings(): ReminderSettings {
  const enabled = useReminderStore((s) => s.enabled);
  const hour = useReminderStore((s) => s.hour);
  const minute = useReminderStore((s) => s.minute);
  const profileId = useReminderStore((s) => s.profileId);
  return {
    supported: REMINDER_SUPPORTED,
    enabled: REMINDER_SUPPORTED && enabled,
    hour,
    minute,
    profileId,
    setEnabled: async (next) => {
      if (!REMINDER_SUPPORTED) return { ok: false, message: t('reminder.notSupported') };
      if (next && !(await requestReminderPermission())) {
        useReminderStore.getState().setEnabled(false);
        return { ok: false, message: t('reminder.noPermission') };
      }
      useReminderStore.getState().setEnabled(next);
      return { ok: true };
    },
    setTime: (h, m) => useReminderStore.getState().setTime(h, m),
    setProfileId: (id) => useReminderStore.getState().setProfileId(id),
  };
}

/** 根布局调用一次：设置或档案变化、App 回到前台时重排提醒；点通知跳到对应运势页 */
export function useReminderSync(): void {
  useEffect(() => {
    if (!REMINDER_SUPPORTED) return;
    void syncDailyReminders();
    const unsubHydrateA = useReminderStore.persist.onFinishHydration(() => void syncDailyReminders());
    const unsubHydrateB = useProfilesStore.persist.onFinishHydration(() => void syncDailyReminders());
    const unsubReminder = useReminderStore.subscribe(() => void syncDailyReminders());
    // 换语言后通知文字要跟着换
    const unsubLocale = useLocaleStore.subscribe((s, prev) => {
      if (s.setting !== prev.setting) void syncDailyReminders();
    });
    const unsubProfiles = useProfilesStore.subscribe((s, prev) => {
      if (s.profiles !== prev.profiles || s.selfId !== prev.selfId) void syncDailyReminders();
    });
    const appState = AppState.addEventListener('change', (st) => {
      if (st === 'active') void syncDailyReminders();
    });
    // 点通知跳到对应运势页。处理完就清掉「最近一次点击」，避免换语言重载后又跳一次
    const open = (resp: Notifications.NotificationResponse | null) => {
      const url = resp?.notification.request.content.data?.url;
      if (typeof url !== 'string') return;
      Notifications.clearLastNotificationResponse();
      router.push(url as never);
    };
    // 冷启动：App 是点通知打开的，点击事件在这里注册监听之前就发出了，要主动取一次（Expo 官方做法）
    open(Notifications.getLastNotificationResponse());
    const tap = Notifications.addNotificationResponseReceivedListener(open);
    return () => {
      unsubHydrateA();
      unsubHydrateB();
      unsubReminder();
      unsubLocale();
      unsubProfiles();
      appState.remove();
      tap.remove();
    };
  }, []);
}
