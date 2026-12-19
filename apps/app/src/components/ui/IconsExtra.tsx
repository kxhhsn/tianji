import { useLocale } from '@/lib/i18n';
import React from 'react';
import Svg, { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';

import type { SFIconProps } from './Icons';

export function ChevronLeft({ size = 16, color = '#8E8E93', strokeWidth = 2.1 }: SFIconProps) {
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

/** 语言设置：地球图标 */
export function GlobeIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8.5} stroke={color} strokeWidth={strokeWidth} />
      <Ellipse cx={12} cy={12} rx={4.2} ry={8.5} stroke={color} strokeWidth={strokeWidth * 0.9} />
      <Line x1={3.8} y1={9.2} x2={20.2} y2={9.2} stroke={color} strokeWidth={strokeWidth * 0.85} />
      <Line x1={3.8} y1={14.8} x2={20.2} y2={14.8} stroke={color} strokeWidth={strokeWidth * 0.85} />
    </Svg>
  );
}

/** 称骨算命：天平秤 */
export function ScaleIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1={12} y1={4} x2={12} y2={20} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1={7.5} y1={20} x2={16.5} y2={20} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1={5} y1={7.5} x2={19} y2={7.5} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Path
        d="M5 7.5L3.2 13.2C3.8 14.5 5 15.2 6.5 15.2C8 15.2 9.2 14.5 9.8 13.2L8 7.5"
        stroke={color}
        strokeWidth={strokeWidth * 0.9}
        strokeLinejoin="round"
      />
      <Path
        d="M16 7.5L14.2 13.2C14.8 14.5 16 15.2 17.5 15.2C19 15.2 20.2 14.5 20.8 13.2L19 7.5"
        stroke={color}
        strokeWidth={strokeWidth * 0.9}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** 紫微斗数：十二宫星盘 */
export function ZiWeiGridIcon({ size = 20, color = '#000', strokeWidth = 1.85 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={3.2} y={3.2} width={17.6} height={17.6} rx={2.8} stroke={color} strokeWidth={strokeWidth} />
      <Rect x={8.4} y={8.4} width={7.2} height={7.2} rx={1} stroke={color} strokeWidth={strokeWidth * 0.85} />
      <Line x1={8.4} y1={3.2} x2={8.4} y2={8.4} stroke={color} strokeWidth={strokeWidth * 0.85} />
      <Line x1={15.6} y1={3.2} x2={15.6} y2={8.4} stroke={color} strokeWidth={strokeWidth * 0.85} />
      <Line x1={8.4} y1={15.6} x2={8.4} y2={20.8} stroke={color} strokeWidth={strokeWidth * 0.85} />
      <Line x1={15.6} y1={15.6} x2={15.6} y2={20.8} stroke={color} strokeWidth={strokeWidth * 0.85} />
      <Line x1={3.2} y1={8.4} x2={8.4} y2={8.4} stroke={color} strokeWidth={strokeWidth * 0.85} />
      <Line x1={3.2} y1={15.6} x2={8.4} y2={15.6} stroke={color} strokeWidth={strokeWidth * 0.85} />
      <Line x1={15.6} y1={8.4} x2={20.8} y2={8.4} stroke={color} strokeWidth={strokeWidth * 0.85} />
      <Line x1={15.6} y1={15.6} x2={20.8} y2={15.6} stroke={color} strokeWidth={strokeWidth * 0.85} />
    </Svg>
  );
}

/** 家人运势 / 双人合盘：多人 */
export function UsersIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={9} cy={8.5} r={3.2} stroke={color} strokeWidth={strokeWidth} />
      <Path
        d="M3.5 19.2C4.2 16.3 6.4 14.6 9 14.6C11.6 14.6 13.8 16.3 14.5 19.2"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <Circle cx={16.2} cy={9.3} r={2.5} stroke={color} strokeWidth={strokeWidth * 0.92} />
      <Path
        d="M15.8 14.8C17.8 15 19.6 16.3 20.3 18.8"
        stroke={color}
        strokeWidth={strokeWidth * 0.92}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** 并排对比 / 流年对比 */
export function CompareIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={3.2} y={4.5} width={7} height={15} rx={2} stroke={color} strokeWidth={strokeWidth} />
      <Rect x={13.8} y={4.5} width={7} height={15} rx={2} stroke={color} strokeWidth={strokeWidth} />
      <Line x1={12} y1={3} x2={12} y2={21} stroke={color} strokeWidth={strokeWidth * 0.75} strokeDasharray="2,2.5" />
    </Svg>
  );
}

/** 互换箭头 */
export function SwapIcon({ size = 16, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4.5 8.5H19.5M19.5 8.5L15.8 4.8M19.5 8.5L15.8 12.2"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M19.5 15.5H4.5M4.5 15.5L8.2 11.8M4.5 15.5L8.2 19.2"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** 犯太岁：盾牌警示 / 岁星 */
export function TaiSuiIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8.5} stroke={color} strokeWidth={strokeWidth} />
      <Path d="M12 7.2V13" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Circle cx={12} cy={16.5} r={1.15} fill={color} />
    </Svg>
  );
}

/** 姓名测试：毛笔 / 签字 */
export function NamePenIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15.8 4.2L19.8 8.2L9.2 18.8L4.2 19.8L5.2 14.8L15.8 4.2Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Line x1={13.5} y1={6.5} x2={17.5} y2={10.5} stroke={color} strokeWidth={strokeWidth * 0.9} />
      <Line x1={12} y1={19.8} x2={20} y2={19.8} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

/** 择吉日：带勾日历 */
export function LuckyDayIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={3.5} y={5} width={17} height={15.5} rx={3} stroke={color} strokeWidth={strokeWidth} />
      <Line x1={3.5} y1={9.6} x2={20.5} y2={9.6} stroke={color} strokeWidth={strokeWidth * 0.9} />
      <Line x1={8} y1={3} x2={8} y2={6.5} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1={16} y1={3} x2={16} y2={6.5} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Path
        d="M8.8 15L11.1 17.2L15.6 12.6"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** 流年运程：轨道/岁轮 */
export function YearOrbitIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8.2} stroke={color} strokeWidth={strokeWidth} />
      <Circle cx={12} cy={12} r={2.4} fill={color} />
      <Path d="M12 3.8V7.2M12 16.8V20.2M3.8 12H7.2M16.8 12H20.2" stroke={color} strokeWidth={strokeWidth * 0.9} strokeLinecap="round" />
    </Svg>
  );
}

/** 格局与日柱：印章/勋章 */
export function GeJuIcon({ size = 20, color = '#000', strokeWidth = 1.9 }: SFIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3.5L19.5 7.8V16.2L12 20.5L4.5 16.2V7.8L12 3.5Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Circle cx={12} cy={12} r={3} stroke={color} strokeWidth={strokeWidth * 0.9} />
    </Svg>
  );
}
