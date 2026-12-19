/**
 * Web 版：浏览器不支持本地定时通知，这里提供同名空实现，
 * 避免在网页端加载 expo-notifications（它在 Web 上会打印警告）。API 与 reminder.ts 保持一致。
 */
import { t } from './i18n';
import type { ReminderSettings } from './reminder';

export const REMINDER_SUPPORTED = false;

export async function requestReminderPermission(): Promise<boolean> {
  return false;
}

export async function syncDailyReminders(): Promise<void> {}

export function useReminderSettings(): ReminderSettings {
  return {
    supported: false,
    enabled: false,
    hour: 8,
    minute: 0,
    profileId: null,
    setEnabled: async () => ({ ok: false, message: t('reminder.notSupported') }),
    setTime: () => {},
    setProfileId: () => {},
  };
}

export function useReminderSync(): void {}
