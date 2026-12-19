import { IconColors, Radii, type IconColorKey } from '@/constants/theme';
import { useLocale } from '@/lib/i18n';
import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

export interface SFIconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
  filled?: boolean;
}

/** 今日 Tab 图标：太阳 */
export function SunIcon({ size = 24, color = '#000', strokeWidth = 1.9, filled }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle
        cx={12}
        cy={12}
        r={4.4}
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={strokeWidth}
      />
      <Line x1={12} y1={2.5} x2={12} y2={5} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1={12} y1={19} x2={12} y2={21.5} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1={2.5} y1={12} x2={5} y2={12} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1={19} y1={12} x2={21.5} y2={12} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1={5.3} y1={5.3} x2={7.1} y2={7.1} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1={16.9} y1={16.9} x2={18.7} y2={18.7} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1={18.7} y1={5.3} x2={16.9} y2={7.1} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1={7.1} y1={16.9} x2={5.3} y2={18.7} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

/** 命盘 Tab 图标：四柱格 */
export function PillarsIcon({ size = 24, color = '#000', strokeWidth = 1.9, filled }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x={3.25}
        y={3.75}
        width={17.5}
        height={16.5}
        rx={3.2}
        fill={filled ? color : 'none'}
        fillOpacity={filled ? 0.14 : 0}
        stroke={color}
        strokeWidth={strokeWidth}
      />
      <Line x1={9.1} y1={3.75} x2={9.1} y2={20.25} stroke={color} strokeWidth={strokeWidth * 0.85} />
      <Line x1={14.9} y1={3.75} x2={14.9} y2={20.25} stroke={color} strokeWidth={strokeWidth * 0.85} />
      <Line x1={3.25} y1={12} x2={20.75} y2={12} stroke={color} strokeWidth={strokeWidth * 0.85} />
    </Svg>
  );
}

/** 发现 Tab 图标：罗盘/星芒 */
export function CompassExploreIcon({ size = 24, color = '#000', strokeWidth = 1.9, filled }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle
        cx={12}
        cy={12}
        r={8.75}
        fill={filled ? color : 'none'}
        fillOpacity={filled ? 0.14 : 0}
        stroke={color}
        strokeWidth={strokeWidth}
      />
      <Path
        d="M15.8 8.2L13.7 13.7L8.2 15.8L10.3 10.3L15.8 8.2Z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={strokeWidth * 0.9}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** 工具 Tab 图标：四方工具格 */
export function ToolsGridIcon({ size = 24, color = '#000', strokeWidth = 1.9, filled }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x={3.5}
        y={3.5}
        width={7}
        height={7}
        rx={2}
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={strokeWidth}
      />
      <Rect
        x={13.5}
        y={3.5}
        width={7}
        height={7}
        rx={2}
        fill={filled ? color : 'none'}
        fillOpacity={filled ? 0.35 : 0}
        stroke={color}
        strokeWidth={strokeWidth}
      />
      <Rect
        x={3.5}
        y={13.5}
        width={7}
        height={7}
        rx={2}
        fill={filled ? color : 'none'}
        fillOpacity={filled ? 0.35 : 0}
        stroke={color}
        strokeWidth={strokeWidth}
      />
      <Rect
        x={13.5}
        y={13.5}
        width={7}
        height={7}
        rx={2}
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={strokeWidth}
      />
    </Svg>
  );
}

/** 我的 Tab 图标：人物轮廓 */
export function PersonIcon({ size = 24, color = '#000', strokeWidth = 1.9, filled }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle
        cx={12}
        cy={8}
        r={3.8}
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={strokeWidth}
      />
      <Path
        d="M4.8 19.6C5.6 16.2 8.4 14.3 12 14.3C15.6 14.3 18.4 16.2 19.2 19.6"
        fill={filled ? color : 'none'}
        fillOpacity={filled ? 0.18 : 0}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function SparklesIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3C12.7 7.6 14.4 9.3 19 10C14.4 10.7 12.7 12.4 12 17C11.3 12.4 9.6 10.7 5 10C9.6 9.3 11.3 7.6 12 3Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Path
        d="M18.2 15.2C18.5 17.1 19.3 17.9 21.2 18.2C19.3 18.5 18.5 19.3 18.2 21.2C17.9 19.3 17.1 18.5 15.2 18.2C17.1 17.9 17.9 17.1 18.2 15.2Z"
        stroke={color}
        strokeWidth={strokeWidth * 0.9}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChatBubbleIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4.5 6.8C4.5 5.25 5.75 4 7.3 4H16.7C18.25 4 19.5 5.25 19.5 6.8V14.2C19.5 15.75 18.25 17 16.7 17H10.2L5.5 20V17H7.3C5.75 17 4.5 15.75 4.5 14.2V6.8Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Circle cx={9.5} cy={10.5} r={1} fill={color} />
      <Circle cx={12} cy={10.5} r={1} fill={color} />
      <Circle cx={14.5} cy={10.5} r={1} fill={color} />
    </Svg>
  );
}

export function CalendarIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={3.5} y={5} width={17} height={15.5} rx={3} stroke={color} strokeWidth={strokeWidth} />
      <Line x1={3.5} y1={9.8} x2={20.5} y2={9.8} stroke={color} strokeWidth={strokeWidth * 0.9} />
      <Line x1={8} y1={3} x2={8} y2={6.5} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1={16} y1={3} x2={16} y2={6.5} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Circle cx={8.5} cy={13.8} r={1.1} fill={color} />
      <Circle cx={12} cy={13.8} r={1.1} fill={color} />
      <Circle cx={15.5} cy={13.8} r={1.1} fill={color} />
      <Circle cx={8.5} cy={17.2} r={1.1} fill={color} />
      <Circle cx={12} cy={17.2} r={1.1} fill={color} />
    </Svg>
  );
}

export function ChartTrendIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1={6} y1={5} x2={6} y2={19} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Rect x={4.3} y={9.5} width={3.4} height={5.2} rx={0.9} fill={color} />
      <Line x1={12} y1={4} x2={12} y2={18} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Rect x={10.3} y={7.2} width={3.4} height={6} rx={0.9} stroke={color} strokeWidth={strokeWidth * 0.9} />
      <Line x1={18} y1={3.5} x2={18} y2={17} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Rect x={16.3} y={5.5} width={3.4} height={5.8} rx={0.9} fill={color} />
    </Svg>
  );
}

export function HeartsRingsIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={9.2} cy={12} r={5.4} stroke={color} strokeWidth={strokeWidth} />
      <Circle cx={14.8} cy={12} r={5.4} stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function BambooStickIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7.5 10H16.5L15.6 19.6C15.53 20.4 14.86 21 14.06 21H9.94C9.14 21 8.47 20.4 8.4 19.6L7.5 10Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Line x1={8.1} y1={14.8} x2={15.9} y2={14.8} stroke={color} strokeWidth={strokeWidth * 0.85} />
      <Line x1={9.8} y1={10} x2={8.4} y2={4.4} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1={12} y1={10} x2={12} y2={3.2} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1={14.2} y1={10} x2={15.8} y2={4.8} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function PosterIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={5} y={3.5} width={14} height={17} rx={2.5} stroke={color} strokeWidth={strokeWidth} />
      <Rect x={8} y={6.5} width={3.6} height={3.6} rx={0.8} fill={color} />
      <Line x1={13.5} y1={7.5} x2={16.2} y2={7.5} stroke={color} strokeWidth={strokeWidth * 0.9} strokeLinecap="round" />
      <Line x1={13.5} y1={10} x2={16.2} y2={10} stroke={color} strokeWidth={strokeWidth * 0.9} strokeLinecap="round" />
      <Path
        d="M7.5 17L10.5 13.8L13 16L15 14.2L16.8 17"
        stroke={color}
        strokeWidth={strokeWidth * 0.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function BellIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M18 15.5V10.5C18 7.19 15.31 4.5 12 4.5C8.69 4.5 6 7.19 6 10.5V15.5L4.3 17.5H19.7L18 15.5Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Path d="M9.8 19.5C10.3 20.4 11.1 21 12 21C12.9 21 13.7 20.4 14.2 19.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function SlidersIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1={4} y1={7} x2={20} y2={7} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Circle cx={9} cy={7} r={2.2} fill={color} />
      <Line x1={4} y1={12} x2={20} y2={12} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Circle cx={15} cy={12} r={2.2} fill={color} />
      <Line x1={4} y1={17} x2={20} y2={17} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Circle cx={10} cy={17} r={2.2} fill={color} />
    </Svg>
  );
}

export function ShieldIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3.2L19 6.2V11.8C19 16.3 16 19.5 12 21C8 19.5 5 16.3 5 11.8V6.2L12 3.2Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Path d="M9 12.2L11.2 14.4L15.4 9.8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function BookOpenIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 6.5C10.4 5.2 8.2 4.6 5 4.8V18.2C8.2 18 10.4 18.6 12 19.8M12 6.5C13.6 5.2 15.8 4.6 19 4.8V18.2C15.8 18 13.6 18.6 12 19.8M12 6.5V19.8"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function EllipsisIcon({ size = 20, color = '#000' }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={6} cy={12} r={1.7} fill={color} />
      <Circle cx={12} cy={12} r={1.7} fill={color} />
      <Circle cx={18} cy={12} r={1.7} fill={color} />
    </Svg>
  );
}

export function PlusSymbol({ size = 20, color = '#000', strokeWidth = 2.1 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 5V19M5 12H19" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function ChevronRight({ size = 16, color = '#8E8E93', strokeWidth = 2.1 }: SFIconProps) {
  const { isRTL } = useLocale();
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={isRTL ? { transform: [{ scaleX: -1 }] } : undefined}
    >
      <Path d="M9 5.5L15.5 12L9 18.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function ChevronDown({ size = 16, color = '#8E8E93', strokeWidth = 2.1 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M5.5 9L12 15.5L18.5 9" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function ChevronUp({ size = 16, color = '#8E8E93', strokeWidth = 2.1 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M5.5 15L12 8.5L18.5 15" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function CloseSymbol({ size = 16, color = '#8E8E93', strokeWidth = 2.2 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function CheckSymbol({ size = 17, color = '#C8372D', strokeWidth = 2.2 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M5 12.5L9.8 17.3L19 7.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function TrashSymbol({ size = 18, color = '#FF3B30', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4.5 7H19.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Path d="M9.2 4H14.8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Path
        d="M6.8 7L7.7 19.3C7.77 20.25 8.56 21 9.52 21H14.48C15.44 21 16.23 20.25 16.3 19.3L17.2 7"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function EditSymbol({ size = 18, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M16.5 3.5L20.5 7.5L8.2 19.8H4.2V15.8L16.5 3.5Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function InfoSymbol({ size = 16, color = '#8E8E93', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8.75} stroke={color} strokeWidth={strokeWidth} />
      <Line x1={12} y1={11} x2={12} y2={16} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Circle cx={12} cy={8} r={1} fill={color} />
    </Svg>
  );
}

export function PinSymbol({ size = 16, color = '#8E8E93', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 21C12 21 18 15.2 18 10C18 6.69 15.31 4 12 4C8.69 4 6 6.69 6 10C6 15.2 12 21 12 21Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Circle cx={12} cy={10} r={2} stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function SearchSymbol({ size = 16, color = '#8E8E93', strokeWidth = 2 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={10.8} cy={10.8} r={6.3} stroke={color} strokeWidth={strokeWidth} />
      <Line x1={15.6} y1={15.6} x2={20.2} y2={20.2} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function CopySymbol({ size = 15, color = '#8E8E93', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={9} y={9} width={11} height={11} rx={2.2} stroke={color} strokeWidth={strokeWidth} />
      <Path
        d="M15 9V6C15 4.9 14.1 4 13 4H6C4.9 4 4 4.9 4 6V13C4 14.1 4.9 15 6 15H9"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function RefreshSymbol({ size = 15, color = '#C8372D', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 12A8 8 0 1 1 17.6 6.3L20 8.5M20 4V8.5H15.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function StopSymbol({ size = 14, color = '#C8372D' }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={6} y={6} width={12} height={12} rx={2.5} fill={color} />
    </Svg>
  );
}

export function ClockSymbol({ size = 18, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8.5} stroke={color} strokeWidth={strokeWidth} />
      <Path d="M12 7.5V12L15 14" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function StarSymbol({ size = 14, filled = true, color = '#FF9500', emptyColor = 'rgba(118,118,128,0.28)' }: {
  size?: number;
  filled?: boolean;
  color?: string;
  emptyColor?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2.8L14.85 8.57L21.22 9.5L16.61 13.99L17.7 20.33L12 17.34L6.3 20.33L7.39 13.99L2.78 9.5L9.15 8.57L12 2.8Z"
        fill={filled ? color : 'none'}
        stroke={filled ? color : emptyColor}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** iOS 设置 App 风格的彩色圆角方块图标容器（29×29，圆角 7，白色图标） */
export function IconBadge({
  color,
  size = 29,
  children,
  style,
}: {
  color: IconColorKey | string;
  size?: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const bg = (IconColors as Record<string, string>)[color] ?? color;
  const radius = size === 29 ? Radii.icon : Math.round(size * 0.24);
  return (
    <View
      style={[
        badgeStyles.box,
        { width: size, height: size, borderRadius: radius, backgroundColor: bg },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const badgeStyles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
