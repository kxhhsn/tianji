import { useLocale } from '@/lib/i18n';
import React from 'react';
import Svg, { Circle, Line, Path, Polyline } from 'react-native-svg';

export interface UI2IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

/** 左箭头（SF Symbols 风格，与 ui/Icons 保持一致） */
export function ChevronLeft({ size = 16, color = '#8E8E93', strokeWidth = 2.1 }: UI2IconProps) {
  const { isRTL } = useLocale();
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={isRTL ? { transform: [{ scaleX: -1 }] } : undefined}
    >
      <Path
        d="M15 5.5L8.5 12L15 18.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** 双向互换图标（合婚甲乙互换） */
export function SwapSymbol({ size = 16, color = '#8E8E93', strokeWidth = 1.9 }: UI2IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7 16V5M7 5L3.8 8.2M7 5L10.2 8.2"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M17 8V19M17 19L13.8 15.8M17 19L20.2 15.8"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** 发送纸飞机图标（AI 问命） */
export function SendSymbol({ size = 16, color = '#FFFFFF', strokeWidth = 1.9 }: UI2IconProps) {
  const { isRTL } = useLocale();
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={isRTL ? { transform: [{ scaleX: -1 }] } : undefined}
    >
      <Path
        d="M21 3L14.2 20.6L10.8 13.2L3.4 9.8L21 3Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Line
        x1={20.5}
        y1={3.5}
        x2={10.8}
        y2={13.2}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** 外部链接图标（获取 API Key） */
export function ExternalLinkSymbol({
  size = 14,
  color = '#C8372D',
  strokeWidth = 1.9,
}: UI2IconProps) {
  const { isRTL } = useLocale();
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={isRTL ? { transform: [{ scaleX: -1 }] } : undefined}
    >
      <Path
        d="M14 4H20V10"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Line
        x1={10}
        y1={14}
        x2={19.6}
        y2={4.4}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <Path
        d="M19 14V18.2C19 19.2 18.2 20 17.2 20H5.8C4.8 20 4 19.2 4 18.2V6.8C4 5.8 4.8 5 5.8 5H10"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** 显示密码眼睛图标 */
export function EyeSymbol({ size = 18, color = '#8E8E93', strokeWidth = 1.9 }: UI2IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M2.5 12C4.5 7.8 8 5.5 12 5.5C16 5.5 19.5 7.8 21.5 12C19.5 16.2 16 18.5 12 18.5C8 18.5 4.5 16.2 2.5 12Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Circle cx={12} cy={12} r={2.8} stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

/** 隐藏密码闭眼图标 */
export function EyeOffSymbol({ size = 18, color = '#8E8E93', strokeWidth = 1.9 }: UI2IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3.5 3.5L20.5 20.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <Path
        d="M10.4 5.7C10.9 5.56 11.45 5.5 12 5.5C16 5.5 19.5 7.8 21.5 12C20.6 13.85 19.4 15.35 17.9 16.45"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M6.4 7.7C4.8 8.8 3.5 10.25 2.5 12C4.5 16.2 8 18.5 12 18.5C13.3 18.5 14.5 18.25 15.6 17.8"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** 下载/保存图标（命格海报） */
export function DownloadSymbol({
  size = 18,
  color = '#FFFFFF',
  strokeWidth = 1.9,
}: UI2IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line
        x1={12}
        y1={4}
        x2={12}
        y2={15.5}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <Polyline
        points="7.5,11.5 12,16 16.5,11.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M4.5 16.5V18.2C4.5 19.2 5.3 20 6.3 20H17.7C18.7 20 19.5 19.2 19.5 18.2V16.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** 分享图标（iOS 风格向上箭出框） */
export function ShareSymbol({ size = 18, color = '#000000', strokeWidth = 1.9 }: UI2IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line
        x1={12}
        y1={14.5}
        x2={12}
        y2={4}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <Polyline
        points="7.8,8.2 12,4 16.2,8.2"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M5 12.5V18.2C5 19.2 5.8 20 6.8 20H17.2C18.2 20 19 19.2 19 18.2V12.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}
