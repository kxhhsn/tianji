import { InkFadeIn } from '@/components/InkMotion';
import { PageScrollView } from '@/components/InkUI';
import { Button, Card, EmptyState, LevelSeal, LoadingState, PosterIcon } from '@/components/ui';
import { DownloadSymbol, ShareSymbol } from '@/components/ui2/Icons';
import {
  Fonts,
  LargeCardLightShadow,
  POSTER_THEMES,
  WuXingColorsLight,
  getLuckyColorSwatch,
  type PosterTheme,
  type PosterThemeId,
} from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import {
  useChart,
  usePersona,
  useProfile,
  type BaziChart,
  type Persona,
  type WuXing,
} from '@/lib/bazi';
import { useFormat, useLocale, useT, useTc } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useToday } from '@/lib/today';
import { embeddedFontCss } from '@/lib/webFonts';
import type { UiKey } from '@/locales/zh-Hans';
import { useProfilesHydrated } from '@/store/profiles';
import * as MediaLibrary from 'expo-media-library';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React, { useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Line,
  Path,
  Polygon,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import ViewShot, { captureRef, type ViewShotRef } from 'react-native-view-shot';

const POSTER_THEME_KEYS: Record<PosterThemeId, UiKey> = {
  xuanzhi: 'poster.theme.xuanzhi',
  inknight: 'poster.theme.inknight',
  cinnabar: 'poster.theme.cinnabar',
};

const POSTER_W = 600;
const POSTER_H = 800;
const WX_ORDER: WuXing[] = ['木', '火', '土', '金', '水'];

/** 在深色/朱砂底海报上调整五行字色，确保高对比度与雅致观感 */
function posterWuXingColor(wx: WuXing, themeId: PosterThemeId): string {
  if (themeId === 'xuanzhi') return WuXingColorsLight[wx].color;
  if (themeId === 'inknight') {
    const map: Record<WuXing, string> = {
      木: '#7BC490',
      火: '#EF7E6E',
      土: '#DFB66E',
      金: '#ECCB6E',
      水: '#7DB2E0',
    };
    return map[wx];
  }
  // 朱砂宫墙
  const map: Record<WuXing, string> = {
    木: '#CBE8CE',
    火: '#FFE0B5',
    土: '#F8DC9F',
    金: '#FFF0C2',
    水: '#C7E2F8',
  };
  return map[wx];
}

function posterDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

function truncateText(s: string, maxLen: number): string {
  return s.length > maxLen ? `${s.slice(0, maxLen - 1)}…` : s;
}

/** 网页版标题字体（public/fonts/），导出图片时要嵌进 SVG */
const WEB_SERIF = 'Noto Serif SC';

/** 3:4 竖版新中式命格海报 SVG（三端一致，Web 端可直接序列化导出高清 PNG） */
function DestinyPosterSvg({
  chart,
  persona,
  theme,
}: {
  chart: BaziChart;
  persona: Persona;
  theme: PosterTheme;
}) {
  const t = useT();
  const f = useFormat();
  const tc = useTc();
  const { isChinese } = useLocale();
  const today = useToday();
  const displayName = tc(chart.input.name?.trim() || t('poster.ownerFallback'));
  const genderStr = chart.input.gender === 'male' ? t('common.maleTitle') : t('common.femaleTitle');
  const metaLine = `${genderStr} · ${t('common.zodiac', { z: f.termWith(chart.shengXiao) })} · ${chart.xingZuo} · ${f.termWith(chart.strength.level)}`;
  const dmBadgeText = t('poster.dayMasterBadge', {
    gan: f.termWith(chart.dayMaster.gan),
    wx: f.termWith(chart.dayMaster.wuXing),
  });
  const dmBadgeW = isChinese ? 80 : Math.max(96, Math.min(156, Math.round(dmBadgeText.length * 7.8 + 26)));
  const dmBadgeX = 548 - dmBadgeW;
  const serif = Platform.OS === 'web' ? `'${WEB_SERIF}', 'Songti SC', Georgia, serif` : Fonts.serif;
  const sans = Platform.OS === 'web' ? "'PingFang SC', 'Microsoft YaHei', sans-serif" : Fonts.sans;

  // 五行小雷达计算
  const rCx = 148;
  const rCy = 548;
  const maxR = isChinese ? 60 : 52;
  const maxPct = Math.max(45, ...WX_ORDER.map((w) => chart.wuXing.percent[w]));
  const angleFor = (idx: number) => ((idx * 72 - 90) * Math.PI) / 180;
  const ptAt = (idx: number, radius: number) => {
    const a = angleFor(idx);
    return { x: rCx + radius * Math.cos(a), y: rCy + radius * Math.sin(a) };
  };
  const radarPoly = WX_ORDER.map((w, i) => {
    const ratio = Math.max(0.1, Math.min(1, chart.wuXing.percent[w] / maxPct));
    const p = ptAt(i, maxR * ratio);
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(' ');

  // 关键词居中排列（纯计算，不在渲染闭包中修改外部变量）
  const rawKeywords = persona.keywords.slice(0, 5);
  const kwGap = isChinese ? 10 : 8;
  const measureKw = (k: string) =>
    isChinese ? Math.max(66, k.length * 16 + 26) : Math.max(58, Math.round(k.length * 7.2 + 22));
  const keywords = rawKeywords.reduce<string[]>((acc, kw) => {
    const next = [...acc, kw];
    const total = next.reduce((s, x) => s + measureKw(x), 0) + kwGap * (next.length - 1);
    return !isChinese && total > 504 && acc.length > 0 ? acc : next;
  }, []);
  const kwWidths = keywords.map(measureKw);
  const kwTotal = kwWidths.reduce((a, b) => a + b, 0) + kwGap * Math.max(0, keywords.length - 1);
  const kwStartX = (POSTER_W - kwTotal) / 2;
  const kwItems = keywords.map((kw, idx) => {
    const offset = kwWidths.slice(0, idx).reduce((a, b) => a + b + kwGap, 0);
    return { kw, x: kwStartX + offset, w: kwWidths[idx] };
  });

  const strengths = persona.strengths.slice(0, 3);
  const growth = persona.growth.slice(0, 2);
  const luckyColors = chart.favorable.luckyColors.slice(0, 4);
  const favorableElements = chart.favorable.yongShen
    .map((w) => f.termWith(w))
    .join(isChinese ? '、' : ', ');

  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${POSTER_W} ${POSTER_H}`}
      style={{ direction: 'ltr' }}
    >
      {/* 底色 */}
      <Rect x={0} y={0} width={POSTER_W} height={POSTER_H} fill={theme.bg} />

      {/* 顶部淡墨远山 */}
      <Path
        d="M0 150 Q120 75 240 118 T480 86 T600 124 L600 0 L0 0 Z"
        fill={theme.mountainFill}
      />
      {/* 底部淡墨远山 */}
      <Path
        d="M0 726 Q150 662 310 702 T600 676 L600 800 L0 800 Z"
        fill={theme.mountainFill}
      />

      {/* 新中式双线画框 */}
      <Rect
        x={20}
        y={20}
        width={POSTER_W - 40}
        height={POSTER_H - 40}
        rx={8}
        fill="none"
        stroke={theme.border}
        strokeWidth={1.6}
      />
      <Rect
        x={28}
        y={28}
        width={POSTER_W - 56}
        height={POSTER_H - 56}
        rx={5}
        fill="none"
        stroke={theme.borderInner}
        strokeWidth={0.9}
      />

      {/* 四角云纹折角 */}
      {[
        'M34 50 L34 34 L50 34',
        'M550 34 L566 34 L566 50',
        'M34 750 L34 766 L50 766',
        'M550 766 L566 766 L566 750',
      ].map((d, idx) => (
        <Path
          key={idx}
          d={d}
          fill="none"
          stroke={theme.gold}
          strokeWidth={2}
          strokeLinecap="round"
        />
      ))}

      {/* 头部：朱砂「命」字印章 + 姓名 + 生辰概览 */}
      <Rect x={52} y={54} width={48} height={48} rx={6} fill={theme.sealBg} />
      <Rect
        x={56}
        y={58}
        width={40}
        height={40}
        rx={4}
        fill="none"
        stroke={theme.sealText}
        strokeOpacity={0.35}
        strokeWidth={1}
      />
      <SvgText
        x={76}
        y={88}
        fontSize={28}
        fontWeight="700"
        fontFamily={serif}
        fill={theme.sealText}
        textAnchor="middle"
      >
        {tc('命')}
      </SvgText>

      <SvgText
        x={116}
        y={78}
        fontSize={isChinese ? 26 : 22}
        fontWeight="700"
        fontFamily={serif}
        fill={theme.text}
      >
        {truncateText(displayName, isChinese ? 10 : 18)}
      </SvgText>
      <SvgText
        x={116}
        y={101}
        fontSize={isChinese ? 13.5 : 12.5}
        fontFamily={sans}
        fill={theme.textSecondary}
      >
        {tc(metaLine)}
      </SvgText>

      {/* 右上角日主五行小徽标 */}
      <Rect
        x={dmBadgeX}
        y={58}
        width={dmBadgeW}
        height={32}
        rx={16}
        fill={theme.tagBg}
        stroke={theme.tagBorder}
        strokeWidth={1}
      />
      <SvgText
        x={dmBadgeX + dmBadgeW / 2}
        y={79}
        fontSize={isChinese ? 13.5 : 12.5}
        fontWeight="700"
        fontFamily={serif}
        fill={theme.tagText}
        textAnchor="middle"
      >
        {tc(dmBadgeText)}
      </SvgText>

      {/* 分隔细线 */}
      <Line x1={52} y1={122} x2={548} y2={122} stroke={theme.borderInner} strokeWidth={1} />

      {/* 八字四柱大字区 */}
      <Rect
        x={52}
        y={140}
        width={496}
        height={138}
        rx={10}
        fill={theme.cardBg}
        stroke={theme.borderInner}
        strokeWidth={1}
      />
      {chart.pillars.map((p, idx) => {
        const colW = 496 / 4;
        const cx = 52 + idx * colW + colW / 2;
        return (
          <React.Fragment key={p.key}>
            {idx > 0 ? (
              <Line
                x1={52 + idx * colW}
                y1={154}
                x2={52 + idx * colW}
                y2={264}
                stroke={theme.borderInner}
                strokeWidth={0.9}
              />
            ) : null}
            <SvgText
              x={cx}
              y={isChinese ? 166 : 161}
              fontSize={isChinese ? 12.5 : 11.5}
              fontFamily={sans}
              fill={theme.textMuted}
              textAnchor="middle"
            >
              {f.termWith(p.label)}
            </SvgText>
            <SvgText
              x={cx}
              y={isChinese ? 214 : 205}
              fontSize={isChinese ? 42 : 36}
              fontWeight="700"
              fontFamily={serif}
              fill={posterWuXingColor(p.ganWuXing, theme.id)}
              textAnchor="middle"
            >
              {p.gan}
            </SvgText>
            <SvgText
              x={cx}
              y={isChinese ? 260 : 246}
              fontSize={isChinese ? 42 : 36}
              fontWeight="700"
              fontFamily={serif}
              fill={posterWuXingColor(p.zhiWuXing, theme.id)}
              textAnchor="middle"
            >
              {p.zhi}
            </SvgText>
            {!isChinese ? (
              <SvgText
                x={cx}
                y={267}
                fontSize={11}
                fontFamily={sans}
                fill={theme.textMuted}
                textAnchor="middle"
              >
                {f.termWith(p.ganZhi)}
              </SvgText>
            ) : null}
          </React.Fragment>
        );
      })}
      {chart.timeUnknown ? (() => {
        const colW = 496 / 4;
        const cx = 52 + 3 * colW + colW / 2;
        return (
          <React.Fragment>
            <Line
              x1={52 + 3 * colW}
              y1={154}
              x2={52 + 3 * colW}
              y2={264}
              stroke={theme.borderInner}
              strokeWidth={0.9}
            />
            <SvgText
              x={cx}
              y={isChinese ? 166 : 161}
              fontSize={isChinese ? 12.5 : 11.5}
              fontFamily={sans}
              fill={theme.textMuted}
              textAnchor="middle"
            >
              {f.termWith('时柱')}
            </SvgText>
            <SvgText
              x={cx}
              y={218}
              fontSize={36}
              fontWeight="700"
              fontFamily={serif}
              fill={theme.textMuted}
              textAnchor="middle"
            >
              ?
            </SvgText>
            <SvgText
              x={cx}
              y={254}
              fontSize={isChinese ? 13 : 11.5}
              fontFamily={sans}
              fill={theme.textMuted}
              textAnchor="middle"
            >
              {tc(t('common.timeUnknown'))}
            </SvgText>
          </React.Fragment>
        );
      })() : null}

      {/* 命格人格主标题 + 签名 motto */}
      <SvgText
        x={POSTER_W / 2}
        y={326}
        fontSize={isChinese ? 28 : persona.title.length > 34 ? 18 : 21}
        fontWeight="700"
        fontFamily={serif}
        fill={theme.text}
        textAnchor="middle"
      >
        {tc(persona.title)}
      </SvgText>
      <SvgText
        x={POSTER_W / 2}
        y={358}
        fontSize={isChinese ? 14.5 : 13}
        fontFamily={serif}
        fill={theme.textSecondary}
        textAnchor="middle"
      >
        {isChinese
          ? `「 ${tc(truncateText(persona.motto, 30))} 」`
          : `“${truncateText(persona.motto, 56)}”`}
      </SvgText>

      {/* 关键词标签行 */}
      {kwItems.map(({ kw, x, w }) => (
        <React.Fragment key={kw}>
          <Rect
            x={x}
            y={378}
            width={w}
            height={30}
            rx={15}
            fill={theme.tagBg}
            stroke={theme.tagBorder}
            strokeWidth={1}
          />
          <SvgText
            x={x + w / 2}
            y={398}
            fontSize={isChinese ? 13 : 11.5}
            fontWeight="600"
            fontFamily={sans}
            fill={theme.tagText}
            textAnchor="middle"
          >
            {tc(kw)}
          </SvgText>
        </React.Fragment>
      ))}

      {/* 中下区：左侧五行雷达 + 右侧优势与成长 */}
      <Rect
        x={52}
        y={432}
        width={496}
        height={232}
        rx={10}
        fill={theme.cardBg}
        stroke={theme.borderInner}
        strokeWidth={1}
      />

      {/* 左：五行小雷达 */}
      <SvgText
        x={rCx}
        y={458}
        fontSize={13}
        fontWeight="700"
        fontFamily={serif}
        fill={theme.textSecondary}
        textAnchor="middle"
      >
        {tc(t('poster.wuXingTitle'))}
      </SvgText>
      {[0.35, 0.7, 1].map((r) => {
        const pts = WX_ORDER.map((_, i) => {
          const p = ptAt(i, maxR * r);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        }).join(' ');
        return (
          <Polygon
            key={r}
            points={pts}
            fill="none"
            stroke={theme.border}
            strokeWidth={r === 1 ? 1.1 : 0.8}
            strokeDasharray={r === 1 ? undefined : '3,3'}
          />
        );
      })}
      {WX_ORDER.map((_, i) => {
        const p = ptAt(i, maxR);
        return (
          <Line
            key={i}
            x1={rCx}
            y1={rCy}
            x2={p.x}
            y2={p.y}
            stroke={theme.borderInner}
            strokeWidth={0.8}
          />
        );
      })}
      <Polygon
        points={radarPoly}
        fill={theme.radarFill}
        stroke={theme.accent}
        strokeWidth={1.8}
      />
      {WX_ORDER.map((w, i) => {
        const ratio = Math.max(0.1, Math.min(1, chart.wuXing.percent[w] / maxPct));
        const p = ptAt(i, maxR * ratio);
        const lp = ptAt(i, maxR + 17);
        const c = posterWuXingColor(w, theme.id);
        return (
          <React.Fragment key={w}>
            <Circle cx={p.x} cy={p.y} r={3.2} fill={c} stroke={theme.cardBg} strokeWidth={1} />
            <SvgText
              x={lp.x}
              y={lp.y + (isChinese ? 4.5 : 3.5)}
              fontSize={isChinese ? 12.5 : 10.5}
              fontWeight="700"
              fontFamily={serif}
              fill={c}
              textAnchor="middle"
            >
              {f.termWith(w)}
            </SvgText>
          </React.Fragment>
        );
      })}

      {/* 中间竖线 */}
      <Line x1={250} y1={452} x2={250} y2={644} stroke={theme.borderInner} strokeWidth={1} />

      {/* 右：天赋优势 & 修行方向 */}
      <SvgText
        x={272}
        y={462}
        fontSize={14}
        fontWeight="700"
        fontFamily={serif}
        fill={theme.accent}
      >
        {tc(t('poster.strengthsTitle'))}
      </SvgText>
      {strengths.map((item, idx) => (
        <React.Fragment key={`s-${idx}`}>
          <Circle cx={278} cy={486 + idx * 26} r={3} fill={theme.gold} />
          <SvgText
            x={290}
            y={491 + idx * 26}
            fontSize={isChinese ? 13 : 12}
            fontFamily={sans}
            fill={theme.text}
          >
            {tc(truncateText(item, isChinese ? 17 : 34))}
          </SvgText>
        </React.Fragment>
      ))}

      <Line x1={272} y1={566} x2={528} y2={566} stroke={theme.borderInner} strokeWidth={0.9} />

      <SvgText
        x={272}
        y={590}
        fontSize={14}
        fontWeight="700"
        fontFamily={serif}
        fill={theme.gold}
      >
        {tc(t('poster.growthTitle'))}
      </SvgText>
      {growth.map((item, idx) => (
        <React.Fragment key={`g-${idx}`}>
          <Circle cx={278} cy={614 + idx * 26} r={3} fill={theme.textMuted} />
          <SvgText
            x={290}
            y={619 + idx * 26}
            fontSize={isChinese ? 13 : 12}
            fontFamily={sans}
            fill={theme.textSecondary}
          >
            {tc(truncateText(item, isChinese ? 17 : 34))}
          </SvgText>
        </React.Fragment>
      ))}

      {/* 底部：幸运色块 + 日期与应用落款 */}
      <SvgText
        x={56}
        y={704}
        fontSize={isChinese ? 12.5 : 11.5}
        fontWeight="600"
        fontFamily={sans}
        fill={theme.textMuted}
      >
        {tc(t('poster.luckyColorsLabel'))}
      </SvgText>
      {luckyColors.map((cname, idx) => {
        const sw = getLuckyColorSwatch(cname);
        const cx = (isChinese ? 144 : 162) + idx * (isChinese ? 66 : 92);
        return (
          <React.Fragment key={cname}>
            <Circle cx={cx} cy={700} r={8} fill={sw.hex} stroke={theme.border} strokeWidth={1.2} />
            <SvgText
              x={cx + 14}
              y={704}
              fontSize={isChinese ? 12.5 : 11.5}
              fontFamily={sans}
              fill={theme.text}
            >
              {f.termWith(cname)}
            </SvgText>
          </React.Fragment>
        );
      })}

      <Line x1={52} y1={726} x2={548} y2={726} stroke={theme.borderInner} strokeWidth={0.9} />

      <SvgText
        x={56}
        y={752}
        fontSize={isChinese ? 12 : 11}
        fontFamily={serif}
        fill={theme.textMuted}
      >
        {tc(t('poster.footerFavorable', { date: posterDate(today), elements: favorableElements }))}
      </SvgText>
      <SvgText
        x={544}
        y={752}
        fontSize={isChinese ? 12.5 : 11}
        fontWeight="700"
        fontFamily={serif}
        fill={theme.textSecondary}
        textAnchor="end"
      >
        {tc(t('poster.brandLine'))}
      </SvgText>
    </Svg>
  );
}

/** Web 端把 DOM 里的 SVG 节点转为高清 PNG 并触发下载 */
async function downloadPosterPngOnWeb(
  container: HTMLElement | null,
  filename: string,
  errs: { env: string; svg: string; render: string; canvas: string },
): Promise<void> {
  if (typeof document === 'undefined' || !container) {
    throw new Error(errs.env);
  }
  const svgEl = container.querySelector('svg');
  if (!svgEl) {
    throw new Error(errs.svg);
  }
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('direction', 'ltr');
  clone.setAttribute('width', String(POSTER_W * 2));
  clone.setAttribute('height', String(POSTER_H * 2));

  const serifText = Array.from(svgEl.querySelectorAll('text'))
    .filter((el) => getComputedStyle(el).fontFamily.includes(WEB_SERIF))
    .map((el) => el.textContent ?? '')
    .join('');
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = await embeddedFontCss(WEB_SERIF, serifText);
  clone.insertBefore(style, clone.firstChild);

  const serializer = new XMLSerializer();
  const svgStr = serializer.serializeToString(clone);
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(errs.render));
      image.src = url;
    });
    // 等内嵌字体解码完再画，否则第一次导出可能还是备用字体
    await img.decode().catch(() => undefined);

    const canvas = document.createElement('canvas');
    canvas.width = POSTER_W * 2;
    canvas.height = POSTER_H * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error(errs.canvas);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function PosterScreen() {
  const { colors, iconColors, wuXing } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const hydrated = useProfilesHydrated();
  const profile = useProfile(id);
  const chartRes = useChart(id);
  const persona = usePersona(id);

  const [themeId, setThemeId] = useState<PosterThemeId>('xuanzhi');
  const [busyAction, setBusyAction] = useState<'save' | 'share' | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const viewShotRef = useRef<ViewShotRef>(null);
  const webWrapRef = useRef<React.ComponentRef<typeof View>>(null);

  const activeTheme = POSTER_THEMES.find((pt) => pt.id === themeId) ?? POSTER_THEMES[0];

  if (!hydrated) {
    return <LoadingState fullScreen label={t('poster.loading')} />;
  }

  if (!profile || chartRes?.status !== 'ok' || !persona) {
    return (
      <PageScrollView>
        <EmptyState
          icon={<LevelSeal text={t('poster.emptySeal')} tone="neutral" variant="outline" size="lg" />}
          title={t('poster.emptyTitle')}
          description={t('poster.emptyDesc')}
          actionTitle={t('common.backHome')}
          onAction={() => router.replace('/')}
        />
      </PageScrollView>
    );
  }

  const chart = chartRes.chart;
  const displayName = chart.input.name?.trim() || t('poster.ownerFallback');

  const handleWebDownload = async () => {
    setStatusMsg(null);
    setBusyAction('save');
    try {
      const node = webWrapRef.current as unknown as HTMLElement | null;
      await downloadPosterPngOnWeb(node, t('poster.filename', { name: displayName }), {
        env: t('poster.webEnvError'),
        svg: t('poster.webSvgError'),
        render: t('poster.webRenderError'),
        canvas: t('poster.webCanvasError'),
      });
      setStatusMsg({ ok: true, text: t('poster.webExportSuccess') });
    } catch (e: unknown) {
      setStatusMsg({
        ok: false,
        text: e instanceof Error ? e.message : t('poster.webExportError'),
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleNativeSave = async () => {
    setStatusMsg(null);
    setBusyAction('save');
    try {
      // 安卓 11+ 往相册里新增图片不需要任何权限；安卓 10 及以下、iOS 才要申请（见 plugins/withStoragePermissionLimit.js）
      if (Platform.OS !== 'android' || Number(Platform.Version) < 30) {
        const perm = await MediaLibrary.requestPermissionsAsync(true);
        if (!perm.granted) {
          setStatusMsg({ ok: false, text: t('poster.noAlbumPerm') });
          return;
        }
      }
      const uri = await captureRef(viewShotRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });
      await MediaLibrary.Asset.create(uri);
      setStatusMsg({ ok: true, text: t('poster.savedToAlbum') });
    } catch (e: unknown) {
      setStatusMsg({
        ok: false,
        text:
          e instanceof Error
            ? t('poster.saveFailed', { msg: e.message })
            : t('poster.saveFailedGeneric'),
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleNativeShare = async () => {
    setStatusMsg(null);
    setBusyAction('share');
    try {
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        setStatusMsg({ ok: false, text: t('poster.shareNotSupported') });
        return;
      }
      const uri = await captureRef(viewShotRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: t('poster.shareDialogTitle', { name: displayName }),
      });
    } catch (e: unknown) {
      setStatusMsg({
        ok: false,
        text:
          e instanceof Error
            ? t('poster.shareFailed', { msg: e.message })
            : t('poster.shareFailedGeneric'),
      });
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: t('poster.titleNamed', { name: displayName }) }} />

      <PageScrollView>
        {/* 配色模板切换 */}
        <Card
          delay={0}
          category={t('poster.themeCat')}
          categoryColor={iconColors.cinnabar}
          categoryIcon={<PosterIcon size={15} color={iconColors.cinnabar} />}
        >
          <View style={styles.themeSwatches}>
            {POSTER_THEMES.map((pt) => {
              const active = pt.id === themeId;
              return (
                <Pressable
                  key={pt.id}
                  onPress={() => {
                    setThemeId(pt.id);
                    setStatusMsg(null);
                  }}
                  style={({ pressed }) => [
                    styles.themeChip,
                    active && styles.themeChipActive,
                    pressed && { opacity: 0.78 },
                  ]}
                >
                  <View
                    style={[
                      styles.themeDot,
                      { backgroundColor: pt.bg, borderColor: pt.border },
                    ]}
                  />
                  <Text
                    style={[
                      styles.themeChipText,
                      active && styles.themeChipTextActive,
                    ]}
                  >
                    {t(POSTER_THEME_KEYS[pt.id])}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        {/* 3:4 竖版海报预览 */}
        <InkFadeIn delay={50} duration={220} offsetY={8} style={styles.posterStage}>
          <View style={[styles.posterFrame, { direction: 'ltr' }]} ref={webWrapRef}>
            <ViewShot
              ref={viewShotRef}
              options={{ format: 'png', quality: 1 }}
              style={styles.posterAspectBox}
            >
              <DestinyPosterSvg chart={chart} persona={persona} theme={activeTheme} />
            </ViewShot>
          </View>
        </InkFadeIn>

        {/* 保存 / 分享 / 下载操作 */}
        <Card delay={100}>
          {Platform.OS === 'web' ? (
            <Button
              title={
                busyAction === 'save' ? t('poster.generatingPng') : t('poster.downloadPng')
              }
              variant="filled"
              size="large"
              haptic
              loading={busyAction === 'save'}
              disabled={busyAction !== null}
              icon={<DownloadSymbol size={17} color={colors.onTint} />}
              onPress={handleWebDownload}
            />
          ) : (
            <View style={styles.actionRow}>
              <Button
                title={busyAction === 'save' ? t('poster.saving') : t('poster.saveToAlbum')}
                variant="filled"
                size="large"
                haptic
                loading={busyAction === 'save'}
                disabled={busyAction !== null}
                icon={<DownloadSymbol size={17} color={colors.onTint} />}
                onPress={handleNativeSave}
                style={{ flex: 1 }}
              />
              <Button
                title={busyAction === 'share' ? t('poster.preparing') : t('poster.share')}
                variant="gray"
                size="large"
                haptic
                loading={busyAction === 'share'}
                disabled={busyAction !== null}
                icon={<ShareSymbol size={17} color={colors.label} />}
                onPress={handleNativeShare}
                style={{ flex: 0.75 }}
              />
            </View>
          )}

          {statusMsg ? (
            <View
              style={[
                styles.statusBox,
                {
                  backgroundColor: statusMsg.ok ? wuXing['木'].soft : colors.badSoft,
                },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  { color: statusMsg.ok ? wuXing['木'].color : colors.bad },
                ]}
              >
                {statusMsg.text}
              </Text>
            </View>
          ) : null}
        </Card>
      </PageScrollView>
    </>
  );
}

const makeStyles = ({ colors, isDark, radius, space }: AppTheme) =>
  StyleSheet.create({
    themeSwatches: {
      flexDirection: 'row',
      gap: space.sm,
      flexWrap: 'wrap',
    },
    themeChip: {
      flex: 1,
      minWidth: 96,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      paddingHorizontal: 10,
      paddingVertical: 10,
      borderRadius: radius.input,
      backgroundColor: colors.fillSecondary,
      borderWidth: 1.5,
      borderColor: 'transparent',
    },
    themeChipActive: {
      backgroundColor: colors.tintSoft,
      borderColor: colors.tint,
    },
    themeDot: {
      width: 14,
      height: 14,
      borderRadius: 7,
      borderWidth: 1.2,
    },
    themeChipText: {
      fontSize: 13.5,
      fontWeight: '500',
      color: colors.secondaryLabel,
    },
    themeChipTextActive: {
      color: colors.tint,
      fontWeight: '600',
    },
    posterStage: {
      alignItems: 'center',
    },
    posterFrame: {
      width: '100%',
      maxWidth: 460,
      borderRadius: radius.largeCard,
      overflow: 'hidden',
      borderWidth: isDark ? StyleSheet.hairlineWidth : 0,
      borderColor: isDark ? colors.separator : 'transparent',
      ...(!isDark ? LargeCardLightShadow : undefined),
    },
    posterAspectBox: {
      width: '100%',
      aspectRatio: 3 / 4,
    },
    actionRow: {
      flexDirection: 'row',
      gap: space.sm,
    },
    statusBox: {
      marginTop: space.md,
      borderRadius: radius.input,
      paddingHorizontal: 12,
      paddingVertical: 10,
      alignItems: 'center',
    },
    statusText: {
      fontSize: 13.5,
      fontWeight: '600',
    },
  });
