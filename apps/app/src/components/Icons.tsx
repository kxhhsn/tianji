import React from 'react';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

export interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

/** 排盘图标：四柱简策 */
export function CompassGridIcon({ size = 22, color = '#1F1A17', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={3.5} y={3.5} width={17} height={17} rx={2.5} stroke={color} strokeWidth={strokeWidth} />
      <Line x1={9.2} y1={3.5} x2={9.2} y2={20.5} stroke={color} strokeWidth={strokeWidth * 0.85} />
      <Line x1={14.8} y1={3.5} x2={14.8} y2={20.5} stroke={color} strokeWidth={strokeWidth * 0.85} />
      <Line x1={3.5} y1={12} x2={20.5} y2={12} stroke={color} strokeWidth={strokeWidth * 0.85} />
    </Svg>
  );
}

/** 运势图标：日月星辰 */
export function SunMoonIcon({ size = 22, color = '#1F1A17', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={4.5} stroke={color} strokeWidth={strokeWidth} />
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

/** 灵境图标：山岫灵星 */
export function SparkLingIcon({ size = 22, color = '#1F1A17', strokeWidth = 1.6 }: IconProps) {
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
      <Circle cx={5.8} cy={17.8} r={1.2} fill={color} />
    </Svg>
  );
}

/** 合婚图标：双环同心 */
export function RingsIcon({ size = 22, color = '#1F1A17', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={9.2} cy={12} r={5.5} stroke={color} strokeWidth={strokeWidth} />
      <Circle cx={14.8} cy={12} r={5.5} stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

/** 档案图标：书册名录 */
export function BookProfilesIcon({ size = 22, color = '#1F1A17', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 4.5C5 3.67 5.67 3 6.5 3H18.5C19.05 3 19.5 3.45 19.5 4V20C19.5 20.55 19.05 21 18.5 21H6.5C5.67 21 5 20.33 5 19.5V4.5Z"
        stroke={color}
        strokeWidth={strokeWidth}
      />
      <Line x1={8.5} y1={3} x2={8.5} y2={21} stroke={color} strokeWidth={strokeWidth * 0.85} />
      <Line x1={11.5} y1={8.5} x2={16.5} y2={8.5} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1={11.5} y1={12.5} x2={16.5} y2={12.5} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

/** AI 问命图标：墨语对话 */
export function AiChatIcon({ size = 22, color = '#1F1A17', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4.5 6.5C4.5 5.12 5.62 4 7 4H17C18.38 4 19.5 5.12 19.5 6.5V14.5C19.5 15.88 18.38 17 17 17H10L5.5 20V17H7C5.62 17 4.5 15.88 4.5 14.5V6.5Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Path
        d="M12 7.2C12.35 9.1 13.1 9.85 15 10.2C13.1 10.55 12.35 11.3 12 13.2C11.65 11.3 10.9 10.55 9 10.2C10.9 9.85 11.65 9.1 12 7.2Z"
        fill={color}
      />
    </Svg>
  );
}

/** 人生 K 线图标：三根蜡烛 */
export function CandleChartIcon({ size = 22, color = '#1F1A17', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1={6} y1={5} x2={6} y2={19} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Rect x={4.2} y={9.5} width={3.6} height={5.5} rx={0.8} fill={color} />
      <Line x1={12} y1={4} x2={12} y2={18} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Rect x={10.2} y={7} width={3.6} height={6.5} rx={0.8} stroke={color} strokeWidth={strokeWidth} fill="none" />
      <Line x1={18} y1={3.5} x2={18} y2={17} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Rect x={16.2} y={5.5} width={3.6} height={6} rx={0.8} fill={color} />
    </Svg>
  );
}

/** 运势日历图标 */
export function CalendarGridIcon({ size = 22, color = '#1F1A17', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={3.5} y={5} width={17} height={15.5} rx={2.5} stroke={color} strokeWidth={strokeWidth} />
      <Line x1={3.5} y1={9.8} x2={20.5} y2={9.8} stroke={color} strokeWidth={strokeWidth * 0.9} />
      <Line x1={8} y1={3} x2={8} y2={6.5} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1={16} y1={3} x2={16} y2={6.5} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Circle cx={8.2} cy={13.6} r={1.1} fill={color} />
      <Circle cx={12} cy={13.6} r={1.1} fill={color} />
      <Circle cx={15.8} cy={13.6} r={1.1} fill={color} />
      <Circle cx={8.2} cy={17.2} r={1.1} fill={color} />
      <Circle cx={12} cy={17.2} r={1.1} fill={color} />
    </Svg>
  );
}

/** 每日灵签图标：竹签筒 */
export function BambooLotIcon({ size = 22, color = '#1F1A17', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7.5 10H16.5L15.6 19.8C15.54 20.48 14.97 21 14.29 21H9.71C9.03 21 8.46 20.48 8.4 19.8L7.5 10Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Line x1={8} y1={14.8} x2={16} y2={14.8} stroke={color} strokeWidth={strokeWidth * 0.85} />
      <Line x1={9.8} y1={10} x2={8.4} y2={4.2} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1={12} y1={10} x2={12} y2={3} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1={14.2} y1={10} x2={15.8} y2={4.6} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

/** 命格海报图标：立轴画卷 */
export function PosterFrameIcon({ size = 22, color = '#1F1A17', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={5} y={3.5} width={14} height={17} rx={2} stroke={color} strokeWidth={strokeWidth} />
      <Rect x={8} y={6.5} width={3.6} height={3.6} rx={0.6} fill={color} />
      <Line x1={13.5} y1={7.5} x2={16.2} y2={7.5} stroke={color} strokeWidth={strokeWidth * 0.9} strokeLinecap="round" />
      <Line x1={13.5} y1={10} x2={16.2} y2={10} stroke={color} strokeWidth={strokeWidth * 0.9} strokeLinecap="round" />
      <Path d="M7.5 17L10.5 13.8L13 16L15 14.2L16.8 17" stroke={color} strokeWidth={strokeWidth * 0.9} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** 设置图标 */
export function SettingsIcon({ size = 20, color = '#1F1A17', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={3.2} stroke={color} strokeWidth={strokeWidth} />
      <Path
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.08a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChevronRightIcon({ size = 18, color = '#6B6259', strokeWidth = 1.7 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M9 6L15 12L9 18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function ChevronLeftIcon({ size = 18, color = '#6B6259', strokeWidth = 1.7 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M15 6L9 12L15 18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function ChevronDownIcon({ size = 18, color = '#6B6259', strokeWidth = 1.7 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 9L12 15L18 9" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function ChevronUpIcon({ size = 18, color = '#6B6259', strokeWidth = 1.7 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 15L12 9L18 15" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function CloseIcon({ size = 18, color = '#6B6259', strokeWidth = 1.7 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 6L18 18M18 6L6 18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function SearchIcon({ size = 16, color = '#6B6259', strokeWidth = 1.7 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={11} cy={11} r={6.5} stroke={color} strokeWidth={strokeWidth} />
      <Line x1={16} y1={16} x2={20.5} y2={20.5} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function EditIcon({ size = 16, color = '#6B6259', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M16.5 3.5L20.5 7.5L8 20H4V16L16.5 3.5Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function TrashIcon({ size = 16, color = '#6B6259', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 7H20" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Path d="M9 4H15" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Path
        d="M6.5 7L7.5 19.5C7.58 20.34 8.28 21 9.12 21H14.88C15.72 21 16.42 20.34 16.5 19.5L17.5 7"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CheckIcon({ size = 16, color = '#B23A2E', strokeWidth = 2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M5 12.5L10 17.5L19 7.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function PlusIcon({ size = 16, color = '#B23A2E', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 5V19M5 12H19" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function PinIcon({ size = 15, color = '#6B6259', strokeWidth = 1.6 }: IconProps) {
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

export function StarIcon({
  size = 14,
  filled = true,
  color = '#A8864F',
  emptyColor = '#DDD2C0',
}: {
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
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function InfoIcon({ size = 15, color = '#6B6259', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8.5} stroke={color} strokeWidth={strokeWidth} />
      <Line x1={12} y1={11} x2={12} y2={16} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Circle cx={12} cy={8} r={0.9} fill={color} />
    </Svg>
  );
}

export function SwapIcon({ size = 16, color = '#6B6259', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M7 16L3 12L7 8M3 12H21M17 8L21 12L17 16" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function CopyIcon({ size = 15, color = '#6B6259', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={9} y={9} width={11} height={11} rx={2} stroke={color} strokeWidth={strokeWidth} />
      <Path
        d="M15 9V6C15 4.9 14.1 4 13 4H6C4.9 4 4 4.9 4 6V13C4 14.1 4.9 15 6 15H9"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function RefreshIcon({ size = 15, color = '#6B6259', strokeWidth = 1.6 }: IconProps) {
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

export function SendIcon({ size = 16, color = '#FCF9F3', strokeWidth = 1.7 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20.5 3.5L10.5 13.5M20.5 3.5L14 20.5L10.5 13.5L3.5 10L20.5 3.5Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function StopIcon({ size = 15, color = '#FCF9F3' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={6} y={6} width={12} height={12} rx={2.2} fill={color} />
    </Svg>
  );
}

export function EyeIcon({ size = 16, color = '#6B6259', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M2.5 12C4.6 8 8 6 12 6C16 6 19.4 8 21.5 12C19.4 16 16 18 12 18C8 18 4.6 16 2.5 12Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Circle cx={12} cy={12} r={2.8} stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function EyeOffIcon({ size = 16, color = '#6B6259', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 3L21 21M10.6 10.6A2.5 2.5 0 0 0 13.4 13.4M6.7 6.8C4.8 8 3.4 9.8 2.5 12C4.6 16 8 18 12 18C13.8 18 15.5 17.5 17 16.6M9.9 6.2C10.6 6.07 11.3 6 12 6C16 6 19.4 8 21.5 12C20.9 13.1 20.2 14.1 19.3 15"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ExternalLinkIcon({ size = 14, color = '#B23A2E', strokeWidth = 1.7 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M14 4H20V10M20 4L11 13M18 13V18.5C18 19.33 17.33 20 16.5 20H5.5C4.67 20 4 19.33 4 18.5V7.5C4 6.67 4.67 6 5.5 6H11"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ShareIcon({ size = 16, color = '#1F1A17', strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={18} cy={5.5} r={2.5} stroke={color} strokeWidth={strokeWidth} />
      <Circle cx={6} cy={12} r={2.5} stroke={color} strokeWidth={strokeWidth} />
      <Circle cx={18} cy={18.5} r={2.5} stroke={color} strokeWidth={strokeWidth} />
      <Line x1={8.3} y1={10.8} x2={15.7} y2={6.7} stroke={color} strokeWidth={strokeWidth} />
      <Line x1={8.3} y1={13.2} x2={15.7} y2={17.3} stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function DownloadIcon({ size = 16, color = '#FCF9F3', strokeWidth = 1.7 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 4V15M12 15L7.5 10.5M12 15L16.5 10.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M4.5 17.5V19C4.5 19.83 5.17 20.5 6 20.5H18C18.83 20.5 19.5 19.83 19.5 19V17.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}
