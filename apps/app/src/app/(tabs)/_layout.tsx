import {
  Button,
  CompassExploreIcon,
  PersonIcon,
  PillarsIcon,
  PlusSymbol,
  SunIcon,
  ToolsGridIcon,
} from '@/components/ui';
import { Layout } from '@/constants/theme';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import type { UiKey } from '@/locales/zh-Hans';
import { Tabs, router, usePathname } from 'expo-router';
import React from 'react';
import { Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type TabRouteName = 'index' | 'charts' | 'explore' | 'tools' | 'me';
type TabHref = '/' | '/charts' | '/explore' | '/tools' | '/me';

const TAB_ITEMS: {
  name: TabRouteName;
  href: TabHref;
  titleKey: UiKey;
  renderIcon: (color: string, size: number, focused: boolean) => React.ReactNode;
}[] = [
  {
    name: 'index',
    href: '/',
    titleKey: 'tabs.today',
    renderIcon: (c, s, f) => <SunIcon size={s} color={c} filled={f} />,
  },
  {
    name: 'charts',
    href: '/charts',
    titleKey: 'tabs.charts',
    renderIcon: (c, s, f) => <PillarsIcon size={s} color={c} filled={f} />,
  },
  {
    name: 'explore',
    href: '/explore',
    titleKey: 'tabs.explore',
    renderIcon: (c, s, f) => <CompassExploreIcon size={s} color={c} filled={f} />,
  },
  {
    name: 'tools',
    href: '/tools',
    titleKey: 'tabs.tools',
    renderIcon: (c, s, f) => <ToolsGridIcon size={s} color={c} filled={f} />,
  },
  {
    name: 'me',
    href: '/me',
    titleKey: 'tabs.me',
    renderIcon: (c, s, f) => <PersonIcon size={s} color={c} filled={f} />,
  },
];

/** 宽屏（Web / 平板）左侧边栏：仿 iPadOS 苹果侧边栏，含品牌印章与 5 项入口 */
function WideSidebar() {
  const pathname = usePathname();
  const { colors, type } = useTheme();
  const t = useT();

  const isActive = (href: TabHref) => {
    if (href === '/') return pathname === '/' || pathname === '/index';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <View
      style={[
        styles.sidebar,
        {
          backgroundColor: colors.surface,
          borderEndColor: colors.separator,
        },
      ]}
    >
      <Pressable onPress={() => router.navigate('/')} style={styles.brandRow}>
        {/* 品牌：App 图标（新月托星）+「天机」 */}
        <Image source={require('../../../assets/images/icon.png')} style={styles.brandIcon} />
        <View style={styles.brandTextWrap}>
          <Text style={[type.headline, { color: colors.label }]}>{t('common.appName')}</Text>
          <Text style={[type.caption1, { color: colors.secondaryLabel }]} numberOfLines={2}>
            {t('tabs.brandSubtitle')}
          </Text>
        </View>
      </Pressable>

      <View style={styles.navList}>
        {TAB_ITEMS.map((item) => {
          const active = isActive(item.href);
          const color = active ? colors.tint : colors.secondaryLabel;
          return (
            <Pressable
              key={item.name}
              onPress={() => router.navigate(item.href)}
              style={({ pressed }) => [
                styles.navItem,
                active && { backgroundColor: colors.tintSoft },
                pressed && !active && { backgroundColor: colors.fillSecondary },
              ]}
            >
              {item.renderIcon(color, 20, active)}
              <Text
                style={[
                  type.subheadline,
                  styles.navLabel,
                  { color: active ? colors.tint : colors.label },
                  active && styles.navLabelActive,
                ]}
                numberOfLines={1}
              >
                {t(item.titleKey)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.sidebarFooter}>
        <Button
          title={t('common.newChart')}
          variant="tinted"
          size="medium"
          icon={<PlusSymbol size={16} color={colors.tint} />}
          onPress={() => router.push('/new')}
          style={{ width: '100%' }}
        />
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const { isWide } = useResponsive();
  const { colors } = useTheme();
  const t = useT();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, Platform.OS === 'web' ? 6 : 8);

  return (
    <View
      style={[
        styles.root,
        { backgroundColor: colors.background },
        isWide && styles.rootWide,
      ]}
    >
      {isWide ? <WideSidebar /> : null}
      <View style={styles.contentWrap}>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: colors.tint,
            tabBarInactiveTintColor: colors.secondaryLabel,
            tabBarStyle: isWide
              ? { display: 'none' }
              : {
                  backgroundColor: colors.tabBar,
                  borderTopColor: colors.separator,
                  borderTopWidth: StyleSheet.hairlineWidth,
                  height: 60 + bottomPad,
                  paddingBottom: bottomPad,
                  paddingTop: 5,
                },
            tabBarLabelStyle: {
              fontSize: 10,
              fontWeight: '500',
              lineHeight: 13,
              marginBottom: 2,
            },
            sceneStyle: {
              backgroundColor: colors.background,
            },
          }}
        >
          {TAB_ITEMS.map((item) => (
            <Tabs.Screen
              key={item.name}
              name={item.name}
              options={{
                title: t(item.titleKey),
                tabBarIcon: ({ color, focused }) =>
                  item.renderIcon(
                    typeof color === 'string' ? color : colors.secondaryLabel,
                    24,
                    focused,
                  ),
              }}
            />
          ))}
        </Tabs>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  rootWide: {
    flexDirection: 'row',
  },
  contentWrap: {
    flex: 1,
  },
  sidebar: {
    width: Layout.sidebarWidth,
    borderEndWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingTop: 22,
    paddingBottom: 20,
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 8,
    marginBottom: 20,
  },
  brandIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
  },
  brandTextWrap: {
    flex: 1,
    gap: 1,
  },
  navList: {
    flex: 1,
    gap: 4,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 10,
  },
  navLabel: {
    fontWeight: '500',
  },
  navLabelActive: {
    fontWeight: '600',
  },
  sidebarFooter: {
    paddingTop: 12,
  },
});
