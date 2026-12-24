import AsyncStorage from '@react-native-async-storage/async-storage';
import type { BirthInput } from '@mim/bazi-core';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { setLocale } from '@/lib/i18n';
import { useAiCacheStore } from '@/store/ai';
import { useLocaleStore } from '@/store/locale';
import { isLotDrawn, markLotDrawn } from '@/store/lotDraws';
import { useProfilesStore } from '@/store/profiles';

import { I18nManager, reloadAppAsync } from './stubs/native';

const input: BirthInput = { name: '甲', gender: 'male', calendar: 'solar', year: 1995, month: 5, day: 3, hour: 12, minute: 0 };
const lotKeys = async () => (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith('mim-ui-lot-')).sort();
const record = { text: '详批', providerId: 'x', model: 'm', createdAt: 0 };

beforeEach(async () => {
  await AsyncStorage.clear();
  useProfilesStore.setState({ profiles: [], selfId: null });
  useAiCacheStore.getState().clearAll();
});

describe('删除档案时本地记录一起清掉', () => {
  it('抽签记录：只留当天的，删档案、清空档案时一起删', async () => {
    const { addProfile, removeProfile, clearAll } = useProfilesStore.getState();
    const a = addProfile(input);
    const b = addProfile({ ...input, name: '乙' });
    await AsyncStorage.setItem(`mim-ui-lot-${a}-2026-12-01`, '1'); // 旧版本攒下来的
    await AsyncStorage.setItem('mim-ui-lot-已删除的档案-2026-12-02', '1');

    await markLotDrawn(a, '2026-12-23');
    await markLotDrawn(b, '2026-12-23');
    expect(await lotKeys()).toEqual([`mim-ui-lot-${a}-2026-12-23`, `mim-ui-lot-${b}-2026-12-23`].sort());
    expect(await isLotDrawn(a, '2026-12-23')).toBe(true);
    expect(await isLotDrawn(a, '2026-12-24')).toBe(false);

    removeProfile(a);
    await vi.waitFor(async () => expect(await lotKeys()).toEqual([`mim-ui-lot-${b}-2026-12-23`]));
    clearAll();
    await vi.waitFor(async () => expect(await lotKeys()).toEqual([]));
  });

  it('删档案只删它自己的 AI 结果，并把「我」换给剩下的档案', () => {
    const { addProfile, removeProfile } = useProfilesStore.getState();
    const a = addProfile(input);
    const b = addProfile({ ...input, name: '乙' });
    useAiCacheStore.getState().saveReading(`${a}:h:v1`, record);
    useAiCacheStore.getState().saveReading(`${b}:h:v1`, record);
    removeProfile(a);
    expect(Object.keys(useAiCacheStore.getState().readings)).toEqual([`${b}:h:v1`]);
    expect(useProfilesStore.getState().selfId).toBe(b);
  });
});

describe('切换书写方向时重载应用', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date(2026, 11, 23) });
    reloadAppAsync.mockClear();
    I18nManager.isRTL = false;
    useLocaleStore.setState({ setting: 'zh-Hans', directionReloadAt: 0, directionReloadRtl: undefined });
    return () => vi.useRealTimers();
  });
  const change = async (setting: 'ar' | 'zh-Hans' | 'en') => {
    const p = setLocale(setting);
    await vi.advanceTimersByTimeAsync(1000);
    await p;
  };

  it('切到阿拉伯语后马上切回中文，两次都重载', async () => {
    await change('ar');
    expect(reloadAppAsync).toHaveBeenCalledTimes(1);
    I18nManager.isRTL = true; // 重载后生效
    await change('zh-Hans');
    expect(I18nManager.forceRTL).toHaveBeenLastCalledWith(false);
    expect(reloadAppAsync).toHaveBeenCalledTimes(2);
  });

  it('方向设置没生效时不会无限重载', async () => {
    await change('ar');
    await change('ar');
    expect(reloadAppAsync).toHaveBeenCalledTimes(1);
  });

  it('方向没变的切换不重载', async () => {
    await change('en');
    expect(reloadAppAsync).not.toHaveBeenCalled();
  });
});
