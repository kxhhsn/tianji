import { Layout } from '@/constants/theme';
import { useWindowDimensions } from 'react-native';

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isWide = width >= Layout.wideBreakpoint;
  const isCompact = width < 380;
  const contentWidth = Math.min(width, Layout.maxContentWidth);
  return { width, height, isWide, isCompact, contentWidth };
}
