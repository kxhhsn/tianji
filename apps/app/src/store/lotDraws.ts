/**
 * 「今天抽过签没有」的记录：每个档案每天一条，键为 mim-ui-lot-<档案 id>-<日期>。
 * 只有当天的有用，抽新签时顺手清掉以前的；删除、清空档案时一起删（见 store/profiles.ts）。
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'mim-ui-lot-';

const keyOf = (profileId: string, date: string) => `${PREFIX}${profileId}-${date}`;

async function removeWhere(test: (key: string) => boolean): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const stale = keys.filter((k) => k.startsWith(PREFIX) && test(k));
    if (stale.length) await AsyncStorage.multiRemove(stale);
  } catch (e) {
    console.warn('[lot] 清理抽签记录失败', e);
  }
}

/** date 为 'YYYY-MM-DD'（灵签的日期） */
export async function isLotDrawn(profileId: string, date: string): Promise<boolean> {
  return (await AsyncStorage.getItem(keyOf(profileId, date))) === '1';
}

export async function markLotDrawn(profileId: string, date: string): Promise<void> {
  await AsyncStorage.setItem(keyOf(profileId, date), '1');
  await removeWhere((k) => !k.endsWith(`-${date}`));
}

/** 删掉某个档案的抽签记录；不传 id 则全部删掉 */
export async function purgeLotDraws(profileId?: string): Promise<void> {
  await removeWhere((k) => profileId === undefined || k.startsWith(`${PREFIX}${profileId}-`));
}
