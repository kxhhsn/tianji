/**
 * 历史时区换算（纯 JS，不依赖 Intl：网页、安卓、单测结果完全一致）。
 *
 * 数据见 tzData.ts（IANA tz 1900–2037）。每个时区编码为 "调色板|跳变"：
 *   调色板：逗号分隔，条目 = 总偏移分钟[/标准偏移分钟][L]
 *           有 /std 表示这段时间实行夏令时；L 表示当地平太阳时（LMT，当地尚未采用标准时区）
 *   跳变：逗号分隔，每项 = 距上一跳变的分钟数（36 进制）+ 调色板下标（1 个 36 进制字符），
 *         第一项从 1900-01-01T00:00Z 起算；第一项之前使用调色板 0
 */
import { TZ_DATA, TZ_INDEX } from './tzData';

const MIN = 60_000;
const EPOCH_1900 = Date.UTC(1900, 0, 1);

export interface ZonePeriod {
  /** 生效起点（UTC 毫秒），第一段为 -Infinity */
  start: number;
  /** 总偏移（分钟，含夏令时） */
  offset: number;
  /** 当时的标准偏移（分钟）；与 offset 不同即为夏令时 */
  std: number;
  /** 当地平太阳时（尚未采用标准时区） */
  lmt: boolean;
}

const cache = new Map<string, ZonePeriod[]>();

function parse(encoded: string): ZonePeriod[] {
  const [pal, tr] = encoded.split('|');
  const palette = pal.split(',').map((e) => {
    const lmt = e.endsWith('L');
    const [o, st] = (lmt ? e.slice(0, -1) : e).split('/');
    const offset = Number(o);
    return { offset, std: st === undefined ? offset : Number(st), lmt };
  });
  const out: ZonePeriod[] = [{ start: -Infinity, ...palette[0] }];
  let t = EPOCH_1900;
  if (tr) {
    for (const item of tr.split(',')) {
      t += parseInt(item.slice(0, -1), 36) * MIN;
      out.push({ start: t, ...palette[parseInt(item.slice(-1), 36)] });
    }
  }
  return out;
}

export function hasTimeZone(zone: string): boolean {
  return zone in TZ_INDEX;
}

export function zonePeriods(zone: string): ZonePeriod[] | undefined {
  let ps = cache.get(zone);
  if (!ps) {
    const i = TZ_INDEX[zone];
    if (i === undefined) return undefined;
    ps = parse(TZ_DATA[i]);
    cache.set(zone, ps);
  }
  return ps;
}

/** 某时刻所在的时段下标（二分） */
function periodIndexAt(ps: ZonePeriod[], utcMs: number): number {
  let lo = 0;
  let hi = ps.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (ps[mid].start <= utcMs) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** 某个 UTC 时刻在该时区的偏移 */
export function zoneOffsetAt(zone: string, utcMs: number): ZonePeriod | undefined {
  const ps = zonePeriods(zone);
  return ps ? ps[periodIndexAt(ps, utcMs)] : undefined;
}

export interface WallToUtcResult {
  utcMs: number;
  period: ZonePeriod;
  /** 钟表时间落在夏令时开始时被跳过的那一小时（实际不存在），已按拨表前的时间理解 */
  gap: boolean;
  /** 钟表时间落在夏令时结束时重复的那一小时，已按先出现的那次（夏令时）理解 */
  ambiguous: boolean;
}

/**
 * 当地钟表时间 → UTC。wallMs 为 Date.UTC(年, 月-1, 日, 时, 分) 形式的"钟表读数"。
 * 时区不存在时返回 undefined。
 */
export function wallToUtc(zone: string, wallMs: number): WallToUtcResult | undefined {
  const ps = zonePeriods(zone);
  if (!ps) return undefined;
  const span = 16 * 60 * MIN;
  const first = periodIndexAt(ps, wallMs - span);
  const hits: number[] = [];
  for (let i = first; i < ps.length && ps[i].start <= wallMs + span; i++) {
    const utc = wallMs - ps[i].offset * MIN;
    const end = i + 1 < ps.length ? ps[i + 1].start : Infinity;
    if (utc >= ps[i].start && utc < end) hits.push(i);
  }
  if (hits.length) {
    const i = hits[0];
    return { utcMs: wallMs - ps[i].offset * MIN, period: ps[i], gap: false, ambiguous: hits.length > 1 };
  }
  // 落在跳变的空档里：按跳变前的偏移理解
  const i = periodIndexAt(ps, wallMs - span);
  let k = i;
  for (let j = i; j < ps.length && ps[j].start <= wallMs + span; j++) {
    if (ps[j].start <= wallMs - ps[j].offset * MIN) k = j;
  }
  const before = ps[Math.max(0, k)];
  const utcMs = wallMs - before.offset * MIN;
  return { utcMs, period: ps[periodIndexAt(ps, utcMs)], gap: true, ambiguous: false };
}

/** UTC → 当地钟表时间（Date.UTC 形式的读数） */
export function utcToWall(zone: string, utcMs: number): number | undefined {
  const p = zoneOffsetAt(zone, utcMs);
  return p ? utcMs + p.offset * MIN : undefined;
}

/** 'UTC+8' 'UTC−3:30' 'UTC+5:45' */
export function formatUtcOffset(minutes: number): string {
  if (minutes === 0) return 'UTC±0';
  const sign = minutes > 0 ? '+' : '−';
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
}
