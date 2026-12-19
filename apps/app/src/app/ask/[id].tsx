import { AiStageLine } from '@/components/AiProgress';
import { InkFadeIn, InkScalePressable } from '@/components/InkMotion';
import { MarkdownView } from '@/components/MarkdownView';
import {
  Button,
  Card,
  CheckSymbol,
  ConfirmDialog,
  CopySymbol,
  EmptyState,
  LevelSeal,
  LoadingState,
  SlidersIcon,
  SparklesIcon,
  StopSymbol,
  TrashSymbol,
} from '@/components/ui';
import { SendSymbol } from '@/components/ui2/Icons';
import { Fonts, Layout } from '@/constants/theme';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { useAiChat, useAiStatus } from '@/lib/ai';
import { useChart, useProfile } from '@/lib/bazi';
import { useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useProfilesHydrated } from '@/store/profiles';
import * as Clipboard from 'expo-clipboard';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import {
  KeyboardEvents,
  useReanimatedKeyboardAnimation,
} from 'react-native-keyboard-controller';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function AskScreen() {
  const { colors, space, wuXing } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isChinese, isRTL } = useLocale();
  const { id } = useLocalSearchParams<{ id: string }>();
  const hydrated = useProfilesHydrated();
  const profile = useProfile(id);
  const chartRes = useChart(id);
  const aiStatus = useAiStatus();
  const chat = useAiChat(id);
  const { isWide } = useResponsive();
  const insets = useSafeAreaInsets();

  const [input, setInput] = useState('');
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [copiedTurnId, setCopiedTurnId] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyTurn = async (turnId: string, content: string) => {
    if (!content) return;
    try {
      await Clipboard.setStringAsync(content);
    } catch {
      return; // 网页在非安全环境下可能无剪贴板权限，静默失败
    }
    setCopiedTurnId(turnId);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      setCopiedTurnId((cur) => (cur === turnId ? null : cur));
    }, 1800);
  };

  const streamingLen = chat.streaming?.text.length ?? 0;
  const turnsLen = chat.turns.length;

  // 键盘弹出后输入栏上移、消息区变矮，滚到底部让最新消息留在输入栏上方
  // 键盘避让：页面铺满到屏幕底部（安卓全面屏），键盘有多高就要让出多高。
  // 输入栏下方放一个与键盘等高、随键盘动画逐帧变化的占位块，输入栏始终贴在键盘上方。
  // 输入栏底部原有的手势条留白会被键盘盖住，占位块扣掉这一段，只保留 10 的间距。
  // （不用 KeyboardAvoidingView + automaticOffset：实测安卓 15 上没扣掉顶部标题栏高度，输入栏仍被挡住）
  const composerBottomPad = Math.max(insets.bottom, 10);
  const { height: keyboardHeight } = useReanimatedKeyboardAnimation();
  const keyboardSpacerStyle = useAnimatedStyle(() => ({
    height: Math.max(Math.abs(keyboardHeight.get()) - (composerBottomPad - 10), 0),
  }));
  useEffect(() => {
    const sub = KeyboardEvents.addListener('keyboardDidShow', () => {
      scrollRef.current?.scrollToEnd({ animated: true });
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (turnsLen > 0 || streamingLen > 0) {
      const timer = setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [turnsLen, streamingLen]);

  const handleSend = () => {
    const q = input.trim();
    if (!q || chat.busy) return;
    setInput('');
    chat.send(q);
  };

  if (!hydrated) {
    return <LoadingState fullScreen label={t('ask.loading')} />;
  }

  if (!profile || chartRes?.status !== 'ok') {
    return (
      <View style={styles.centerState}>
        <View style={styles.emptyWrap}>
          <EmptyState
            icon={<LevelSeal text={t('ask.emptySeal')} tone="neutral" variant="outline" size="lg" />}
            title={t('ask.emptyTitle')}
            description={t('ask.emptyDesc')}
            actionTitle={t('common.backHome')}
            onAction={() => router.replace('/')}
          />
        </View>
      </View>
    );
  }

  const chart = chartRes.chart;
  const displayName = chart.input.name?.trim() || t('common.unnamed');
  const hasConversation = chat.turns.length > 0 || Boolean(chat.streaming);
  const needsConfigError =
    chat.errorKind === 'config' || chat.errorKind === 'auth' || chat.errorKind === 'model';

  return (
    <>
      <Stack.Screen
        options={{
          title: t('ask.titleNamed', { name: displayName }),
          headerRight: () =>
            hasConversation ? (
              <Pressable
                onPress={() => setClearConfirmOpen(true)}
                hitSlop={10}
                style={({ pressed }) => [styles.clearBtn, pressed && { opacity: 0.65 }]}
              >
                <TrashSymbol size={15} color={colors.secondaryLabel} />
                <Text style={styles.clearBtnText}>{t('common.clear')}</Text>
              </Pressable>
            ) : null,
        }}
      />

      <View style={styles.root}>
        {/* 未配置 AI 提醒条 */}
        {aiStatus.ready && !aiStatus.configured ? (
          <View style={styles.bannerOuter}>
            <Pressable
              onPress={() => router.push('/ai-settings')}
              style={({ pressed }) => [styles.unconfigBanner, pressed && { opacity: 0.78 }]}
            >
              <SlidersIcon size={15} color={colors.tint} />
              <Text style={styles.unconfigText}>{t('ask.unconfigText')}</Text>
              <Text style={styles.unconfigAction}>{t('common.goSettings')}</Text>
            </Pressable>
          </View>
        ) : null}

        {/* 消息流 */}
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            isWide && { paddingHorizontal: space.xxl },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.chatInner}>
            {/* 空对话欢迎页 + 推荐问题 */}
            {!hasConversation ? (
              <InkFadeIn delay={0} duration={200} offsetY={8} style={styles.welcomeWrap}>
                <Card large style={styles.welcomeCard}>
                  <View style={styles.xuanjiBadgeRow}>
                    <View style={styles.xuanjiAvatar}>
                      <Text style={styles.xuanjiAvatarText}>{t('ai.xuanjiShort')}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={styles.welcomeNameRow}>
                        <Text style={styles.welcomeTitle}>{t('ask.welcomeTitle')}</Text>
                        <LevelSeal text={t('ask.readChartSeal')} tone="tint" variant="soft" size="xs" />
                      </View>
                      <View style={styles.welcomeBaziRow}>
                        <View style={[styles.welcomeBaziPillars, isRTL && styles.ltrRowInRtl]}>
                          {chart.pillars.map((p) => (
                            <Text
                              key={p.key}
                              style={[
                                styles.welcomeBaziPair,
                                !isChinese && styles.welcomeBaziPairLatin,
                              ]}
                            >
                              <Text style={{ color: wuXing[p.ganWuXing].color }}>
                                {f.termWith(p.gan)}
                              </Text>
                              {!isChinese ? (
                                <Text style={{ color: colors.tertiaryLabel }}>-</Text>
                              ) : null}
                              <Text style={{ color: wuXing[p.zhiWuXing].color }}>
                                {f.termWith(p.zhi)}
                              </Text>
                            </Text>
                          ))}
                          {chart.timeUnknown ? (
                            <Text style={[styles.welcomeBaziPair, { color: colors.tertiaryLabel }]}>
                              {t('common.timeUnknownMark')}
                            </Text>
                          ) : null}
                        </View>
                        <Text style={styles.welcomeDm}>· {chart.dayMaster.title}</Text>
                      </View>
                    </View>
                  </View>

                  <Text style={styles.welcomeMsg}>{t('ask.welcomeMsg', { name: displayName })}</Text>

                  <View style={styles.suggestSection}>
                    <Text style={styles.suggestHeading}>{t('ask.suggestHeading')}</Text>
                    <View style={styles.suggestList}>
                      {chat.suggestions.map((q) => (
                        <InkScalePressable
                          key={q}
                          onPress={() => chat.send(q)}
                          scaleTo={0.98}
                          style={styles.suggestChip}
                        >
                          <SparklesIcon size={14} color={colors.tint} />
                          <Text style={styles.suggestChipText}>{q}</Text>
                        </InkScalePressable>
                      ))}
                    </View>
                  </View>
                </Card>
              </InkFadeIn>
            ) : null}

            {/* 历史消息 */}
            {chat.turns.map((turn) => {
              const isUser = turn.role === 'user';
              return isUser ? (
                <View key={turn.id} style={styles.userRow}>
                  <View style={styles.userBubble}>
                    <Text style={styles.userText}>{turn.content}</Text>
                  </View>
                </View>
              ) : (
                <View key={turn.id} style={styles.assistantRow}>
                  <View style={styles.assistantSeal}>
                    <Text style={styles.assistantSealText}>{t('ai.xuanjiShort')}</Text>
                  </View>
                  <View style={styles.assistantCol}>
                    <View style={styles.assistantBubble}>
                      <MarkdownView content={turn.content} compact />
                    </View>
                    <View style={styles.assistantFooter}>
                      <Pressable
                        onPress={() => handleCopyTurn(turn.id, turn.content)}
                        hitSlop={6}
                        style={({ pressed }) => [styles.copyBtn, pressed && { opacity: 0.65 }]}
                        accessibilityLabel={t('ask.copyReplyA11y')}
                      >
                        {copiedTurnId === turn.id ? (
                          <CheckSymbol size={12} color={colors.good} />
                        ) : (
                          <CopySymbol size={12} color={colors.secondaryLabel} />
                        )}
                        <Text
                          style={[
                            styles.copyBtnText,
                            copiedTurnId === turn.id && styles.copyBtnTextCopied,
                          ]}
                        >
                          {copiedTurnId === turn.id ? t('common.copied') : t('common.copy')}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              );
            })}

            {/* 正在思考 / 流式输出 */}
            {chat.streaming ? (
              <View style={styles.assistantRow}>
                <View style={styles.assistantSeal}>
                  <Text style={styles.assistantSealText}>{t('ai.xuanjiShort')}</Text>
                </View>
                <View style={styles.assistantCard}>
                  {chat.streaming.status === 'thinking' ? (
                    <View style={styles.thinkingBox}>
                      <View style={styles.thinkingRow}>
                        <ActivityIndicator size="small" color={colors.tint} />
                        <Text style={styles.thinkingText}>{t('ask.thinkingText')}</Text>
                      </View>
                      <AiStageLine progress={chat.streaming.progress} />
                    </View>
                  ) : (
                    <MarkdownView content={chat.streaming.text} streaming compact />
                  )}
                </View>
              </View>
            ) : null}
          </View>
        </ScrollView>

        {/* 底部错误提示条 */}
        {chat.error ? (
          <View style={styles.errorOuter}>
            <View style={styles.errorBar}>
              <Text style={styles.errorBarText}>{chat.error}</Text>
              {needsConfigError ? (
                <Button
                  title={t('common.goSettings')}
                  variant="filled"
                  size="small"
                  onPress={() => router.push('/ai-settings')}
                />
              ) : null}
            </View>
          </View>
        ) : null}

        {/* 底部输入栏 */}
        <View
          style={[
            styles.composerOuter,
            { paddingBottom: composerBottomPad },
          ]}
        >
          <View style={styles.composerInner}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder={
                chat.busy ? t('ask.inputPlaceholderBusy') : t('ask.inputPlaceholder')
              }
              placeholderTextColor={colors.tertiaryLabel}
              multiline
              maxLength={800}
              editable={!chat.busy}
              style={styles.composerInput}
              onKeyPress={(e) => {
                if (Platform.OS === 'web') {
                  const native = e.nativeEvent as unknown as {
                    key?: string;
                    shiftKey?: boolean;
                  };
                  if (native.key === 'Enter' && !native.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }
              }}
            />

            {chat.busy ? (
              <InkScalePressable onPress={chat.stop} style={styles.stopActionBtn}>
                <StopSymbol size={14} color={colors.onTint} />
                <Text style={styles.actionBtnText}>{t('common.stop')}</Text>
              </InkScalePressable>
            ) : (
              <InkScalePressable
                onPress={handleSend}
                disabled={!input.trim()}
                style={[
                  styles.sendActionBtn,
                  !input.trim() && styles.sendActionBtnDisabled,
                ]}
              >
                <SendSymbol size={15} color={colors.onTint} />
                <Text style={styles.actionBtnText}>{t('common.send')}</Text>
              </InkScalePressable>
            )}
          </View>
        </View>
        {/* 键盘占位：高度跟随键盘，把消息区和输入栏整体顶到键盘上方 */}
        <Animated.View style={keyboardSpacerStyle} />
      </View>

      <ConfirmDialog
        visible={clearConfirmOpen}
        title={t('ask.clearConfirmTitle')}
        message={t('ask.clearConfirmMsg', { name: displayName })}
        confirmText={t('ask.clearConfirmTitle')}
        destructive
        onCancel={() => setClearConfirmOpen(false)}
        onConfirm={() => {
          chat.clear();
          setClearConfirmOpen(false);
        }}
      />
    </>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
    },
    centerState: {
      flex: 1,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
      padding: space.lg,
    },
    emptyWrap: {
      width: '100%',
      maxWidth: 420,
    },
    clearBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    clearBtnText: {
      fontSize: 14,
      color: colors.secondaryLabel,
      fontWeight: '500',
    },
    bannerOuter: {
      paddingHorizontal: space.lg,
      paddingTop: space.sm,
      alignItems: 'center',
    },
    unconfigBanner: {
      width: '100%',
      maxWidth: Layout.maxContentWidth,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.tintSoft,
      borderRadius: radius.card,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    unconfigText: {
      flex: 1,
      fontSize: 13,
      color: colors.label,
    },
    unconfigAction: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.tint,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: space.lg,
      paddingTop: space.lg,
      paddingBottom: space.xxl,
      alignItems: 'center',
    },
    chatInner: {
      width: '100%',
      maxWidth: Layout.maxContentWidth,
      gap: space.md,
    },
    welcomeWrap: {
      width: '100%',
    },
    welcomeCard: {
      gap: space.md,
    },
    xuanjiBadgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    xuanjiAvatar: {
      width: 44,
      height: 44,
      borderRadius: radius.card,
      backgroundColor: colors.tintSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    xuanjiAvatarText: {
      fontFamily: Fonts.serif,
      fontSize: 22,
      fontWeight: '700',
      color: colors.tint,
    },
    welcomeNameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
    },
    welcomeTitle: {
      fontSize: 17,
      fontWeight: '600',
      color: colors.label,
    },
    welcomeBaziRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 6,
      marginTop: 3,
    },
    welcomeBaziPillars: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 6,
    },
    ltrRowInRtl: {
      flexDirection: 'row-reverse',
    },
    welcomeBaziPair: {
      fontFamily: Fonts.serif,
      fontSize: 14,
      fontWeight: '700',
    },
    welcomeBaziPairLatin: {
      fontSize: 13,
    },
    welcomeDm: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
    },
    welcomeMsg: {
      fontSize: 15,
      lineHeight: 23,
      color: colors.secondaryLabel,
    },
    suggestSection: {
      gap: 8,
      marginTop: 2,
    },
    suggestHeading: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    suggestList: {
      gap: 8,
    },
    suggestChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      paddingHorizontal: 13,
      paddingVertical: 11,
    },
    suggestChipText: {
      flex: 1,
      fontSize: 14,
      color: colors.label,
      lineHeight: 20,
    },
    userRow: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
    },
    userBubble: {
      maxWidth: '84%',
      backgroundColor: colors.tintSoft,
      borderRadius: 18,
      borderTopEndRadius: 5,
      paddingHorizontal: 15,
      paddingVertical: 10,
    },
    userText: {
      fontSize: 15,
      lineHeight: 22,
      color: colors.label,
    },
    assistantRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 9,
    },
    assistantSeal: {
      width: 30,
      height: 30,
      borderRadius: 9,
      backgroundColor: colors.tintSoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 2,
    },
    assistantSealText: {
      fontFamily: Fonts.serif,
      fontSize: 15,
      fontWeight: '700',
      color: colors.tint,
    },
    assistantCol: {
      flex: 1,
      gap: 5,
    },
    assistantBubble: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderTopStartRadius: 5,
      paddingHorizontal: 15,
      paddingVertical: 12,
    },
    assistantFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingStart: 4,
    },
    copyBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: radius.pill,
      backgroundColor: colors.fillSecondary,
    },
    copyBtnText: {
      fontSize: 12,
      color: colors.secondaryLabel,
      fontWeight: '500',
    },
    copyBtnTextCopied: {
      color: colors.good,
      fontWeight: '600',
    },
    assistantCard: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderTopStartRadius: 5,
      paddingHorizontal: 15,
      paddingVertical: 12,
    },
    thinkingBox: {
      gap: 4,
    },
    thinkingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    thinkingText: {
      fontSize: 14,
      fontWeight: '500',
      color: colors.label,
    },
    errorOuter: {
      paddingHorizontal: space.lg,
      paddingBottom: space.sm,
      alignItems: 'center',
    },
    errorBar: {
      width: '100%',
      maxWidth: Layout.maxContentWidth,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
      backgroundColor: colors.badSoft,
      borderRadius: radius.input,
      paddingHorizontal: 13,
      paddingVertical: 10,
    },
    errorBarText: {
      flex: 1,
      fontSize: 13,
      lineHeight: 19,
      color: colors.bad,
    },
    composerOuter: {
      backgroundColor: colors.surface,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
      paddingHorizontal: space.lg,
      paddingTop: 10,
      alignItems: 'center',
    },
    composerInner: {
      width: '100%',
      maxWidth: Layout.maxContentWidth,
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 8,
    },
    composerInput: {
      flex: 1,
      minHeight: 42,
      maxHeight: 112,
      backgroundColor: colors.fill,
      borderRadius: 20,
      paddingHorizontal: 15,
      paddingVertical: 10,
      fontSize: 15,
      lineHeight: 20,
      color: colors.label,
    },
    sendActionBtn: {
      height: 42,
      paddingHorizontal: 15,
      borderRadius: 21,
      backgroundColor: colors.tint,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
    },
    sendActionBtnDisabled: {
      opacity: 0.4,
    },
    stopActionBtn: {
      height: 42,
      paddingHorizontal: 15,
      borderRadius: 21,
      backgroundColor: colors.bad,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
    },
    actionBtnText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.onTint,
    },
  });
