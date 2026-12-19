/**
 * 档案备份码：把全部档案打包成一段文字，换手机、换浏览器时粘贴恢复（手机与网页通用）。
 *
 * - 只包含档案（出生信息）和「我」是哪一份；不包含 AI Key、AI 缓存和设置。
 * - 格式：`TIANJI1:` + base64(UTF-8 JSON)。前后可以带说明文字，粘贴时会自动找到备份码。
 * - 恢复是合并：同一份档案（同 id）保留较新的修改，其余新增；已有档案不会被删除。
 *
 * UI 用法：
 *   const b = useBackup();
 *   b.count                 // 当前档案数
 *   await b.copy()          // 复制备份码到剪贴板
 *   const r = b.restore(text)  // { ok: true, added, updated, unchanged } | { ok: false, message }
 */
import type { BirthInput } from '@mim/bazi-core';
import * as Clipboard from 'expo-clipboard';
import { useCallback } from 'react';

import { useProfilesStore, type Profile } from '@/store/profiles';

import { safeComputeChart } from './bazi';
import { t } from './i18n';

const PREFIX = 'TIANJI1:';

interface BackupData {
  v: 1;
  profiles: Profile[];
  selfId: string | null;
}

export type RestoreResult =
  | { ok: true; added: number; updated: number; unchanged: number; skipped: number }
  | { ok: false; message: string };

// ───────────────────────── 编码 ─────────────────────────

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** UTF-8 编码（不依赖 TextEncoder，手机与网页一致） */
function utf8Encode(s: string): number[] {
  const bytes: number[] = [];
  const e = encodeURIComponent(s);
  for (let i = 0; i < e.length; i++) {
    if (e[i] === '%') {
      bytes.push(parseInt(e.slice(i + 1, i + 3), 16));
      i += 2;
    } else bytes.push(e.charCodeAt(i));
  }
  return bytes;
}

function utf8Decode(bytes: number[]): string {
  return decodeURIComponent(bytes.map((b) => `%${b.toString(16).padStart(2, '0')}`).join(''));
}

function toBase64(bytes: number[]): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const [a, b = 0, c = 0] = [bytes[i], bytes[i + 1], bytes[i + 2]];
    const n = (a << 16) | (b << 8) | c;
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63];
    out += i + 1 < bytes.length ? B64[(n >> 6) & 63] : '=';
    out += i + 2 < bytes.length ? B64[n & 63] : '=';
  }
  return out;
}

function fromBase64(s: string): number[] {
  const clean = s.replace(/=+$/, '');
  const bytes: number[] = [];
  let buf = 0;
  let bits = 0;
  for (const ch of clean) {
    const v = B64.indexOf(ch);
    if (v < 0) throw new Error('bad base64');
    buf = (buf << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buf >> bits) & 0xff);
    }
  }
  return bytes;
}

// ───────────────────────── 生成与解析 ─────────────────────────

export function makeBackupCode(profiles: Profile[], selfId: string | null): string {
  const data: BackupData = {
    v: 1,
    profiles: profiles.map((p) => ({ id: p.id, createdAt: p.createdAt, updatedAt: p.updatedAt, input: p.input })),
    selfId,
  };
  return PREFIX + toBase64(utf8Encode(JSON.stringify(data)));
}

/** 从粘贴的文字里取出备份数据；格式不对返回 null */
export function parseBackupCode(text: string): BackupData | null {
  const compact = text.replace(/\s+/g, '');
  const at = compact.indexOf(PREFIX);
  if (at < 0) return null;
  const body = compact.slice(at + PREFIX.length).match(/^[A-Za-z0-9+/]+=*/)?.[0];
  if (!body) return null;
  try {
    const data = JSON.parse(utf8Decode(fromBase64(body))) as Partial<BackupData>;
    if (data?.v !== 1 || !Array.isArray(data.profiles)) return null;
    return { v: 1, profiles: data.profiles, selfId: typeof data.selfId === 'string' ? data.selfId : null };
  } catch {
    return null;
  }
}

function isProfile(p: unknown): p is Profile {
  const x = p as Profile;
  return (
    !!x &&
    typeof x.id === 'string' &&
    x.id.length > 0 &&
    x.id.length <= 64 &&
    typeof x.createdAt === 'number' &&
    typeof x.updatedAt === 'number' &&
    !!x.input &&
    typeof x.input === 'object'
  );
}

/**
 * 把备份合并进现有档案（纯函数，便于测试）。
 * 无效的档案（结构不对、出生信息排不出盘）跳过。
 */
export function mergeBackup(
  current: Profile[],
  currentSelfId: string | null,
  data: BackupData,
  isValidInput: (input: BirthInput) => boolean,
): { profiles: Profile[]; selfId: string | null; added: number; updated: number; unchanged: number; skipped: number } {
  const byId = new Map(current.map((p) => [p.id, p]));
  let added = 0;
  let updated = 0;
  let unchanged = 0;
  let skipped = 0;
  for (const raw of data.profiles) {
    if (!isProfile(raw) || !isValidInput(raw.input)) {
      skipped++;
      continue;
    }
    const p: Profile = { id: raw.id, createdAt: raw.createdAt, updatedAt: raw.updatedAt, input: raw.input };
    const old = byId.get(p.id);
    if (!old) {
      byId.set(p.id, p);
      added++;
    } else if (p.updatedAt > old.updatedAt) {
      byId.set(p.id, { ...p, createdAt: old.createdAt });
      updated++;
    } else unchanged++;
  }
  const profiles = [...byId.values()].sort((a, b) => b.createdAt - a.createdAt);
  const has = (id: string | null) => !!id && byId.has(id);
  const selfId = has(currentSelfId) ? currentSelfId : has(data.selfId) ? data.selfId : (profiles[0]?.id ?? null);
  return { profiles, selfId, added, updated, unchanged, skipped };
}

// ───────────────────────── Hook ─────────────────────────

export function useBackup() {
  const count = useProfilesStore((s) => s.profiles.length);

  const copy = useCallback(async () => {
    const { profiles, selfId } = useProfilesStore.getState();
    const code = makeBackupCode(profiles, selfId);
    await Clipboard.setStringAsync(`${t('backup.codeHeader', { n: profiles.length })}\n${code}`);
  }, []);

  const restore = useCallback((text: string): RestoreResult => {
    const data = parseBackupCode(text);
    if (!data) return { ok: false, message: t('backup.err.invalid') };
    const { profiles, selfId, replaceProfiles } = useProfilesStore.getState();
    const r = mergeBackup(profiles, selfId, data, (input) => safeComputeChart(input).status === 'ok');
    if (r.added + r.updated + r.unchanged === 0) return { ok: false, message: t('backup.err.empty') };
    replaceProfiles(r.profiles, r.selfId);
    return { ok: true, added: r.added, updated: r.updated, unchanged: r.unchanged, skipped: r.skipped };
  }, []);

  return { count, copy, restore };
}
