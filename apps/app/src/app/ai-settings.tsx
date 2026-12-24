import { PageScrollView } from '@/components/InkUI';
import {
  Button,
  Card,
  CheckSymbol,
  ChevronDown,
  ChevronUp,
  GroupedSection,
  InfoSymbol,
  LevelSeal,
  ListRow,
  RefreshSymbol,
  SparklesIcon,
} from '@/components/ui';
import {
  ChevronLeft,
  ExternalLinkSymbol,
  EyeOffSymbol,
  EyeSymbol,
} from '@/components/ui2/Icons';
import { Fonts } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import {
  baseURLWarning,
  listModels,
  maskKey,
  testConnection,
  useAiProviders,
  useAiSettings,
  useProviderGroups,
  type AiConfig,
  type AiProvider,
} from '@/lib/ai';
import { useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { Stack } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';

/** 手机 App 里 Key 存在系统加密存储；浏览器没有加密存储，文字要如实说明 */
const PRIVACY_FOOTER =
  Platform.OS === 'web' ? 'aiSettings.privacyFooterWeb' : 'aiSettings.privacyFooter';

export default function AiSettingsScreen() {
  const { colors, iconColors, wuXing } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const ai = useAiSettings();
  const providers = useAiProviders();
  const providerGroups = useProviderGroups();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedProvider = selectedId ? providers.find((p) => p.id === selectedId) : undefined;
  const activeProvider = ai.activeProviderId
    ? providers.find((p) => p.id === ai.activeProviderId)
    : undefined;

  const renderProviderList = (list: AiProvider[]) =>
    list.map((p, idx) => {
      const cfg = ai.getConfig(p.id);
      const isActive = ai.activeProviderId === p.id;
      const isConfigured = p.keyOptional
        ? Boolean(cfg.model && cfg.baseURL)
        : Boolean(cfg.apiKey);
      const subtitle =
        isActive && cfg.model ? t('aiSettings.currentModelSub', { model: cfg.model }) : p.description;
      return (
        <ListRow
          key={p.id}
          title={p.name}
          titleColor={isActive ? colors.tint : undefined}
          titleAccessory={
            <View style={styles.titleAccessoryRow}>
              {p.keyOptional ? (
                <View style={[styles.badgeKeyOptional, { backgroundColor: colors.tintSoft }]}>
                  <Text style={[styles.badgeKeyOptionalText, { color: colors.tint }]}>
                    {t('aiSettings.keyOptionalBadge')}
                  </Text>
                </View>
              ) : null}
              {isActive ? (
                <LevelSeal text={t('aiSettings.activeBadge')} tone="tint" size="xs" />
              ) : isConfigured ? (
                <View style={[styles.badgeConfigured, { backgroundColor: wuXing['木'].soft }]}>
                  <Text style={[styles.badgeConfiguredText, { color: wuXing['木'].color }]}>
                    {t('aiSettings.configuredBadge')}
                  </Text>
                </View>
              ) : null}
            </View>
          }
          subtitle={subtitle}
          chevron
          showSeparator={idx < list.length - 1}
          onPress={() => setSelectedId(p.id)}
        />
      );
    });

  return (
    <>
      <Stack.Screen
        options={{
          title: selectedProvider
            ? t('aiSettings.providerTitle', { name: selectedProvider.name })
            : t('aiSettings.title'),
        }}
      />

      <PageScrollView>
        {selectedProvider ? (
          <ProviderDetailView
            // Key 读出来之前打开的话，读完要重新填一遍表单，否则一保存就把已有的 Key 清空了
            key={`${selectedProvider.id}:${ai.keysLoaded}`}
            provider={selectedProvider}
            initialConfig={ai.getConfig(selectedProvider.id)}
            isActive={ai.activeProviderId === selectedProvider.id}
            onBack={() => setSelectedId(null)}
            onSaveKey={(key) => ai.setKey(selectedProvider.id, key)}
            onSaveModel={(model) => ai.setModel(selectedProvider.id, model)}
            onSaveBaseURL={(url) => ai.setBaseURL(selectedProvider.id, url)}
            onSetActive={() => ai.setActiveProvider(selectedProvider.id)}
            webRememberKeys={ai.webRememberKeys}
            onSetWebRememberKeys={(v) => void ai.setWebRememberKeys(v)}
          />
        ) : (
          <>
            {/* 当前使用总览 */}
            <Card
              large
              delay={0}
              category={t('aiSettings.overviewCat')}
              categoryColor={iconColors.purple}
              categoryIcon={<SparklesIcon size={15} color={iconColors.purple} />}
              headerRight={
                ai.activeProviderId ? (
                  <LevelSeal
                    text={activeProvider?.name ?? t('aiSettings.selectedSeal')}
                    tone="tint"
                    size="xs"
                    animated
                  />
                ) : (
                  <LevelSeal
                    text={t('aiSettings.disabledSeal')}
                    tone="neutral"
                    variant="outline"
                    size="xs"
                  />
                )
              }
            >
              {!ai.keysLoaded ? (
                <View style={styles.inlineLoading}>
                  <ActivityIndicator size="small" color={colors.tint} />
                  <Text style={styles.introText}>{t('aiSettings.loadingKeys')}</Text>
                </View>
              ) : (
                <Text style={styles.introText}>
                  {ai.activeProviderId
                    ? t('aiSettings.currentUsing', {
                        provider: activeProvider?.name ?? ai.activeProviderId,
                        model:
                          ai.getConfig(ai.activeProviderId).model || t('aiSettings.modelUnset'),
                      })
                    : t('aiSettings.overviewEmpty')}
                </Text>
              )}
            </Card>

            {/* 按 useProviderGroups 分三组：国内平台 / 本地模型 / 海外平台 */}
            {providerGroups.map((group) => {
              const list = providers.filter((p) => p.region === group.region);
              if (list.length === 0) return null;
              return (
                <GroupedSection
                  key={group.region}
                  title={t('aiSettings.groupTitle', { title: group.title, n: list.length })}
                  footer={group.footer}
                >
                  {renderProviderList(list)}
                </GroupedSection>
              );
            })}

            <View style={styles.privacyFooter}>
              <Text style={styles.privacyFooterText}>{t(PRIVACY_FOOTER)}</Text>
            </View>
          </>
        )}
      </PageScrollView>
    </>
  );
}

function ProviderDetailView({
  provider,
  initialConfig,
  isActive,
  onBack,
  onSaveKey,
  onSaveModel,
  onSaveBaseURL,
  onSetActive,
  webRememberKeys,
  onSetWebRememberKeys,
}: {
  provider: AiProvider;
  initialConfig: AiConfig;
  isActive: boolean;
  onBack: () => void;
  onSaveKey: (key: string) => Promise<void>;
  onSaveModel: (model: string) => void;
  onSaveBaseURL: (url: string) => void;
  onSetActive: () => void;
  webRememberKeys: boolean;
  onSetWebRememberKeys: (remember: boolean) => void;
}) {
  const { colors, type, wuXing } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const [apiKey, setApiKeyState] = useState(initialConfig.apiKey);
  const [showKey, setShowKey] = useState(false);
  const [model, setModelState] = useState(initialConfig.model);
  const [testResult, setTestResult] = useState<
    { ok: true; reply: string; ms: number } | { ok: false; message: string } | null
  >(null);
  const [baseURL, setBaseURLState] = useState(initialConfig.baseURL || provider.baseURL);
  // 接口地址换了域名：已保存的 Key 不能跟着发到新地址，先清空，让用户确认后重新填写
  const [keyCleared, setKeyCleared] = useState(false);
  const savedOrigin = originOf(initialConfig.baseURL || provider.baseURL);
  // 改了任何一项，之前的测试结果就不作数了
  const setApiKey = (val: string) => {
    setApiKeyState(val);
    setTestResult(null);
  };
  const setModel = (val: string) => {
    setModelState(val);
    setTestResult(null);
  };
  const setBaseURL = (val: string) => {
    setBaseURLState(val);
    setTestResult(null);
    if (!initialConfig.apiKey) return;
    const sameOrigin = originOf(val.trim() || provider.baseURL) === savedOrigin;
    if (!sameOrigin && apiKey === initialConfig.apiKey) {
      setApiKeyState('');
      setKeyCleared(true);
    } else if (sameOrigin && keyCleared && !apiKey) {
      setApiKeyState(initialConfig.apiKey);
      setKeyCleared(false);
    }
  };
  const [showAdvanced, setShowAdvanced] = useState(Boolean(provider.editableBaseURL));
  const [showSetup, setShowSetup] = useState(false);
  const [activePresetIdx, setActivePresetIdx] = useState<number | null>(() => {
    if (!provider.baseURLPresets) return null;
    const initUrl = (initialConfig.baseURL || provider.baseURL).trim().replace(/\/+$/, '');
    const idx = provider.baseURLPresets.findIndex(
      (pr) => pr.url.trim().replace(/\/+$/, '') === initUrl,
    );
    return idx >= 0 ? idx : null;
  });

  const [savedHint, setSavedHint] = useState<string | null>(null);
  const [loadingModels, setLoadingModels] = useState(false);
  const [fetchedModels, setFetchedModels] = useState<string[]>([]);
  const [modelsError, setModelsError] = useState<string | null>(null);
  const [modelFilter, setModelFilter] = useState('');

  const [testing, setTesting] = useState(false);

  const buildDraftConfig = (): AiConfig => ({
    providerId: provider.id,
    apiKey: apiKey.trim(),
    model: model.trim(),
    baseURL: baseURL.trim() || provider.baseURL,
  });

  /** 草稿和已保存的不一样（获取模型、测试连接只用草稿，不会保存） */
  const unsaved =
    apiKey.trim() !== initialConfig.apiKey ||
    model.trim() !== initialConfig.model ||
    (baseURL.trim() || provider.baseURL) !== initialConfig.baseURL;

  const persistAll = async () => {
    await onSaveKey(apiKey.trim());
    onSaveModel(model.trim());
    const trimmedUrl = baseURL.trim();
    if (provider.editableBaseURL || trimmedUrl !== provider.baseURL) {
      onSaveBaseURL(trimmedUrl);
    } else {
      onSaveBaseURL('');
    }
  };

  const handleSave = async () => {
    await persistAll();
    setSavedHint(t('aiSettings.savedMsg'));
    setTimeout(() => setSavedHint(null), 2200);
  };

  const handleFetchModels = async () => {
    setModelsError(null);
    setLoadingModels(true);
    try {
      const list = await listModels(buildDraftConfig());
      setFetchedModels(list);
      if (list.length === 0) {
        setModelsError(t('aiSettings.noModelsReturned'));
      }
    } catch (e: unknown) {
      setModelsError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoadingModels(false);
    }
  };

  const handleTest = async () => {
    setTestResult(null);
    setTesting(true);
    try {
      const res = await testConnection(buildDraftConfig());
      if (res.ok) {
        setTestResult({ ok: true, reply: res.reply, ms: res.ms });
      } else {
        setTestResult({ ok: false, message: res.error.message });
      }
    } finally {
      setTesting(false);
    }
  };

  const handleActivate = async () => {
    await persistAll();
    onSetActive();
    setSavedHint(t('aiSettings.activatedMsg', { name: provider.name }));
    setTimeout(() => setSavedHint(null), 2400);
  };

  const filteredModels = modelFilter.trim()
    ? fetchedModels.filter((m) => m.toLowerCase().includes(modelFilter.trim().toLowerCase()))
    : fetchedModels;

  const canActivate = Boolean(
    (apiKey.trim() || provider.keyOptional) &&
      model.trim() &&
      (baseURL.trim() || provider.baseURL),
  );

  const urlWarning = baseURLWarning(provider.id, baseURL);

  const matchedPreset = provider.baseURLPresets
    ? (provider.baseURLPresets.find(
        (pr) => pr.url.trim().replace(/\/+$/, '') === baseURL.trim().replace(/\/+$/, ''),
      ) ?? (activePresetIdx !== null ? provider.baseURLPresets[activePresetIdx] : undefined))
    : undefined;

  const matchedKeyRoute = provider.keyRoutes?.find((r) =>
    r.prefixes.some((prefix) => apiKey.trim().startsWith(prefix)),
  );

  const renderBaseURLSection = () =>
    provider.editableBaseURL ? (
      <View style={styles.fieldBlock}>
        <Text style={styles.fieldLabel}>
          {provider.baseURL ? t('aiSettings.baseUrlLabel') : t('aiSettings.baseUrlRequired')}
        </Text>

        {/* 地址预设胶囊（如 Ollama：本机 / 局域网电脑 / Ollama 云端） */}
        {provider.baseURLPresets && provider.baseURLPresets.length > 0 ? (
          <View style={styles.presetChipsRow}>
            {provider.baseURLPresets.map((preset, idx) => {
              const selected =
                baseURL.trim().replace(/\/+$/, '') === preset.url.trim().replace(/\/+$/, '') ||
                activePresetIdx === idx;
              return (
                <Pressable
                  key={preset.label}
                  onPress={() => {
                    setBaseURL(preset.url);
                    setActivePresetIdx(idx);
                  }}
                  style={({ pressed }) => [
                    styles.presetChip,
                    selected && styles.presetChipSelected,
                    pressed && { opacity: 0.75 },
                  ]}
                >
                  <Text
                    style={[
                      styles.presetChipText,
                      selected && styles.presetChipTextSelected,
                    ]}
                  >
                    {preset.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        <View style={styles.inputWrap}>
          <TextInput
            value={baseURL}
            onChangeText={(val) => {
              setBaseURL(val);
              if (provider.baseURLPresets) {
                const idx = provider.baseURLPresets.findIndex(
                  (pr) => pr.url.trim().replace(/\/+$/, '') === val.trim().replace(/\/+$/, ''),
                );
                setActivePresetIdx(idx >= 0 ? idx : null);
              }
            }}
            placeholder={provider.baseURL || 'https://example.com/v1'}
            placeholderTextColor={colors.tertiaryLabel}
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.textInput}
          />
        </View>

        {matchedPreset ? (
          <Text style={styles.presetHintText}>{matchedPreset.hint}</Text>
        ) : null}

        {urlWarning ? (
          <View style={styles.warningBox}>
            <InfoSymbol size={14} color={colors.warning} />
            <Text style={styles.warningText}>{urlWarning}</Text>
          </View>
        ) : null}
      </View>
    ) : (
      <View style={styles.advancedBlock}>
        <Pressable
          onPress={() => setShowAdvanced((v) => !v)}
          style={({ pressed }) => [styles.advancedToggle, pressed && { opacity: 0.7 }]}
        >
          <Text style={styles.advancedToggleText}>{t('aiSettings.advancedBaseUrl')}</Text>
          {showAdvanced ? (
            <ChevronUp size={15} color={colors.secondaryLabel} />
          ) : (
            <ChevronDown size={15} color={colors.secondaryLabel} />
          )}
        </Pressable>
        {showAdvanced ? (
          <View style={styles.advancedInner}>
            <View style={styles.inputWrap}>
              <TextInput
                value={baseURL}
                onChangeText={setBaseURL}
                placeholder={provider.baseURL}
                placeholderTextColor={colors.tertiaryLabel}
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.textInput}
              />
            </View>
            <Text style={styles.smallMuted}>
              {t('aiSettings.defaultUrl', { url: provider.baseURL })}
            </Text>
            {urlWarning ? (
              <View style={styles.warningBox}>
                <InfoSymbol size={14} color={colors.warning} />
                <Text style={styles.warningText}>{urlWarning}</Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    );

  const renderApiKeySection = () => (
    <View style={styles.fieldBlock}>
      <View style={styles.fieldLabelRow}>
        <Text style={styles.fieldLabel}>
          {provider.keyOptional ? t('aiSettings.apiKeyOptional') : t('aiSettings.apiKeyLabel')}
        </Text>
        {initialConfig.apiKey ? (
          <Text style={styles.maskedHint}>
            {t('aiSettings.savedMask', { mask: maskKey(initialConfig.apiKey) })}
          </Text>
        ) : null}
      </View>
      <View style={styles.inputWrap}>
        <TextInput
          value={apiKey}
          onChangeText={setApiKey}
          placeholder={provider.keyPlaceholder}
          placeholderTextColor={colors.tertiaryLabel}
          secureTextEntry={!showKey}
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.textInput}
        />
        <Pressable
          onPress={() => setShowKey((v) => !v)}
          hitSlop={8}
          style={styles.eyeBtn}
          accessibilityLabel={
            showKey ? t('aiSettings.hideKeyA11y') : t('aiSettings.showKeyA11y')
          }
        >
          {showKey ? (
            <EyeOffSymbol size={17} color={colors.secondaryLabel} />
          ) : (
            <EyeSymbol size={17} color={colors.secondaryLabel} />
          )}
        </Pressable>
      </View>
      {keyCleared && !apiKey ? (
        <Text style={[styles.smallMuted, { color: colors.warning }]}>{t('aiSettings.keyClearedOnUrlChange')}</Text>
      ) : null}
      {Platform.OS === 'web' ? (
        <View style={styles.rememberRow}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.rememberTitle}>{t('aiSettings.rememberKeyTitle')}</Text>
            <Text style={styles.smallMuted}>
              {webRememberKeys ? t('aiSettings.rememberKeySubOn') : t('aiSettings.rememberKeySubOff')}
            </Text>
          </View>
          <Switch
            value={webRememberKeys}
            onValueChange={onSetWebRememberKeys}
            trackColor={{ true: colors.tint, false: colors.fill }}
          />
        </View>
      ) : null}
      {matchedKeyRoute ? (
        <Text style={[styles.smallMuted, { color: colors.tint }]}>
          {t('aiSettings.keyRouteMatched', {
            label: matchedKeyRoute.label,
            url: matchedKeyRoute.baseURL,
          })}
        </Text>
      ) : null}
    </View>
  );

  return (
    <View style={styles.detailWrap}>
      {/* 返回列表栏 */}
      <Pressable
        onPress={onBack}
        style={({ pressed }) => [styles.backBar, pressed && { opacity: 0.7 }]}
      >
        <ChevronLeft size={16} color={colors.tint} />
        <Text style={styles.backBarText}>{t('aiSettings.backList')}</Text>
      </Pressable>

      {/* 平台概要卡片 */}
      <Card large delay={0}>
        <View style={styles.detailHeader}>
          <View style={{ flex: 1, gap: 4 }}>
            <View style={styles.providerTitleRow}>
              <Text style={[type.title3, styles.detailName]}>{provider.name}</Text>
              {provider.keyOptional ? (
                <View style={[styles.badgeKeyOptional, { backgroundColor: colors.tintSoft }]}>
                  <Text style={[styles.badgeKeyOptionalText, { color: colors.tint }]}>
                    {t('aiSettings.keyOptionalBadge')}
                  </Text>
                </View>
              ) : null}
              {isActive ? (
                <LevelSeal text={t('aiSettings.activeBadge')} tone="tint" size="xs" animated />
              ) : null}
            </View>
            <Text style={styles.providerDesc}>{provider.description}</Text>
          </View>
          {provider.keyUrl ? (
            <Pressable
              onPress={() => {
                void WebBrowser.openBrowserAsync(provider.keyUrl);
              }}
              style={({ pressed }) => [styles.getKeyBtn, pressed && { opacity: 0.72 }]}
            >
              <Text style={styles.getKeyText}>
                {provider.keyUrlLabel ?? t('aiSettings.getKeyDefault')}
              </Text>
              <ExternalLinkSymbol size={13} color={colors.tint} />
            </Pressable>
          ) : null}
        </View>

        {provider.note ? (
          <View style={styles.noteBox}>
            <InfoSymbol size={15} color={colors.warning} />
            <Text style={styles.noteText}>{provider.note}</Text>
          </View>
        ) : null}

        {/* 可折叠的「怎么用」编号列表（如 Ollama） */}
        {provider.setup && provider.setup.length > 0 ? (
          <View style={styles.setupBlock}>
            <Pressable
              onPress={() => setShowSetup((v) => !v)}
              style={({ pressed }) => [styles.setupToggle, pressed && { opacity: 0.72 }]}
            >
              <View style={styles.setupToggleLeft}>
                <InfoSymbol size={15} color={colors.tint} />
                <Text style={styles.setupToggleText}>{t('aiSettings.setupToggle')}</Text>
              </View>
              {showSetup ? (
                <ChevronUp size={15} color={colors.secondaryLabel} />
              ) : (
                <ChevronDown size={15} color={colors.secondaryLabel} />
              )}
            </Pressable>
            {showSetup ? (
              <View style={styles.setupList}>
                {provider.setup.map((step, idx) => (
                  <View key={idx} style={styles.setupStepRow}>
                    <View style={styles.setupStepNum}>
                      <Text style={styles.setupStepNumText}>{idx + 1}</Text>
                    </View>
                    <Text style={styles.setupStepText}>{step}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        ) : null}

        <View style={styles.sectionDivider} />

        {/* 免 Key 本地模型（Ollama）：地址先于 Key，更顺手；其余：Key 先于地址 */}
        {provider.keyOptional ? (
          <>
            {renderBaseURLSection()}
            {renderApiKeySection()}
          </>
        ) : (
          <>
            {renderApiKeySection()}
            {renderBaseURLSection()}
          </>
        )}

        <View style={styles.sectionDivider} />

        {/* 3. 模型选择 */}
        <View style={styles.fieldBlock}>
          <Text style={styles.fieldLabel}>{t('aiSettings.modelLabel')}</Text>

          {/* 模型输入框 + 显眼的「获取模型列表」按钮同行排列 */}
          <View style={styles.modelInputRow}>
            <View style={[styles.inputWrap, { flex: 1 }]}>
              <TextInput
                value={model}
                onChangeText={setModel}
                placeholder={
                  provider.defaultModel ||
                  (provider.id === 'ollama'
                    ? t('aiSettings.modelPlaceholderOllama')
                    : t('aiSettings.modelPlaceholderDefault'))
                }
                placeholderTextColor={colors.tertiaryLabel}
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.textInput}
              />
            </View>
            <Pressable
              onPress={handleFetchModels}
              disabled={loadingModels}
              style={({ pressed }) => [
                styles.fetchProminentBtn,
                pressed && { opacity: 0.72 },
                loadingModels && { opacity: 0.55 },
              ]}
            >
              <RefreshSymbol size={14} color={colors.tint} />
              <Text style={styles.fetchProminentText}>
                {loadingModels ? t('aiSettings.fetchingModels') : t('aiSettings.fetchModelsBtn')}
              </Text>
            </Pressable>
          </View>

          {/* 快捷建议模型 */}
          {provider.suggestedModels.length > 0 ? (
            <View style={styles.suggestedWrap}>
              <Text style={styles.smallMuted}>{t('aiSettings.suggestedModels')}</Text>
              <View style={styles.modelChips}>
                {provider.suggestedModels.map((m) => {
                  const selected = model.trim() === m;
                  return (
                    <Pressable
                      key={m}
                      onPress={() => setModel(m)}
                      style={({ pressed }) => [
                        styles.modelChip,
                        selected && styles.modelChipSelected,
                        pressed && { opacity: 0.75 },
                      ]}
                    >
                      <Text
                        style={[styles.modelChipText, selected && styles.modelChipTextSelected]}
                      >
                        {m}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {loadingModels ? (
            <View style={styles.inlineLoading}>
              <ActivityIndicator size="small" color={colors.tint} />
              <Text style={styles.smallMuted}>{t('aiSettings.fetchingLiveModels')}</Text>
            </View>
          ) : null}

          {modelsError ? (
            <View style={styles.errorNoteBox}>
              <Text style={styles.errorNoteText}>{modelsError}</Text>
            </View>
          ) : null}

          {/* 拉取到的模型列表 */}
          {fetchedModels.length > 0 ? (
            <View style={styles.fetchedBox}>
              <View style={styles.fetchedTop}>
                <Text style={styles.fetchedTitle}>
                  {t('aiSettings.fetchedCount', { n: fetchedModels.length })}
                </Text>
                {fetchedModels.length > 10 ? (
                  <TextInput
                    value={modelFilter}
                    onChangeText={setModelFilter}
                    placeholder={t('aiSettings.filterModelsPlaceholder')}
                    placeholderTextColor={colors.tertiaryLabel}
                    autoCapitalize="none"
                    style={styles.filterInput}
                  />
                ) : null}
              </View>
              <ScrollView style={styles.fetchedList} nestedScrollEnabled>
                {filteredModels.map((m) => {
                  const selected = model.trim() === m;
                  return (
                    <Pressable
                      key={m}
                      onPress={() => setModel(m)}
                      style={({ pressed }) => [
                        styles.fetchedRow,
                        selected && styles.fetchedRowSelected,
                        pressed && { opacity: 0.72 },
                      ]}
                    >
                      <Text
                        style={[
                          styles.fetchedRowText,
                          selected && { color: colors.tint, fontWeight: '600' },
                        ]}
                      >
                        {m}
                      </Text>
                      {selected ? <CheckSymbol size={15} color={colors.tint} /> : null}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}
        </View>

        <View style={styles.sectionDivider} />

        {/* 4. 操作按钮区：保存 / 测试连接 / 设为当前使用 */}
        <View style={styles.actionsStack}>
          <View style={styles.actionRow}>
            <Button
              title={t('aiSettings.saveBtn')}
              variant="gray"
              size="medium"
              onPress={handleSave}
              style={{ flex: 1 }}
            />
            <Button
              title={testing ? t('aiSettings.testingBtn') : t('aiSettings.testBtn')}
              variant="gray"
              size="medium"
              loading={testing}
              disabled={testing}
              onPress={handleTest}
              style={{ flex: 1 }}
            />
          </View>

          <Button
            title={isActive ? t('aiSettings.activateActiveBtn') : t('aiSettings.activateBtn')}
            variant="filled"
            size="large"
            haptic
            disabled={!canActivate}
            onPress={handleActivate}
          />
          {!canActivate ? (
            <Text style={styles.activateTip}>
              {provider.keyOptional
                ? t('aiSettings.activateTipOptional')
                : t('aiSettings.activateTipRequired')}
            </Text>
          ) : null}
        </View>

        {savedHint ? (
          <View style={[styles.savedBanner, { backgroundColor: wuXing['木'].soft }]}>
            <CheckSymbol size={15} color={wuXing['木'].color} />
            <Text style={[styles.savedBannerText, { color: wuXing['木'].color }]}>
              {savedHint}
            </Text>
          </View>
        ) : null}

        {testing ? (
          <View style={styles.testLoadingBox}>
            <ActivityIndicator size="small" color={colors.tint} />
            <Text style={styles.smallMuted}>{t('aiSettings.testingMsg')}</Text>
          </View>
        ) : null}

        {testResult ? (
          <View
            style={[
              styles.testResultBox,
              {
                backgroundColor: testResult.ok ? wuXing['木'].soft : colors.badSoft,
              },
            ]}
          >
            {testResult.ok ? (
              <>
                <Text style={[styles.testTitle, { color: wuXing['木'].color }]}>
                  {t('aiSettings.testSuccess', { ms: testResult.ms })}
                </Text>
                <Text style={styles.testOkReply}>
                  {t('aiSettings.testReply', {
                    reply: testResult.reply || t('aiSettings.testReplyEmpty'),
                  })}
                </Text>
                {unsaved ? (
                  <Text style={styles.testOkReply}>{t('aiSettings.testNotSaved')}</Text>
                ) : null}
              </>
            ) : (
              <>
                <Text style={[styles.testTitle, { color: colors.bad }]}>
                  {t('aiSettings.testFailed')}
                </Text>
                <Text style={styles.testErrMsg}>{testResult.message}</Text>
              </>
            )}
          </View>
        ) : null}
      </Card>

      {/* 隐私说明 */}
      <View style={styles.privacyFooter}>
        <Text style={styles.privacyFooterText}>{t(PRIVACY_FOOTER)}</Text>
      </View>
    </View>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    introText: {
      fontSize: 14,
      lineHeight: 21,
      color: colors.secondaryLabel,
    },
    inlineLoading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingVertical: 4,
    },
    providerTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
    },
    providerDesc: {
      fontSize: 13,
      color: colors.secondaryLabel,
    },
    titleAccessoryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      flexWrap: 'wrap',
    },
    badgeKeyOptional: {
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: radius.xs,
    },
    badgeKeyOptionalText: {
      fontSize: 11,
      fontWeight: '600',
    },
    badgeConfigured: {
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: radius.xs,
    },
    badgeConfiguredText: {
      fontSize: 11,
      fontWeight: '600',
    },
    detailWrap: {
      gap: space.md,
    },
    backBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      alignSelf: 'flex-start',
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: radius.pill,
      backgroundColor: colors.surface,
    },
    backBarText: {
      fontSize: 13.5,
      fontWeight: '600',
      color: colors.tint,
    },
    detailHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 10,
    },
    detailName: {
      color: colors.label,
    },
    getKeyBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 11,
      paddingVertical: 6.5,
      borderRadius: radius.pill,
      backgroundColor: colors.tintSoft,
    },
    getKeyText: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.tint,
    },
    noteBox: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      marginTop: space.md,
      backgroundColor: colors.warningSoft,
      borderRadius: radius.input,
      padding: 11,
    },
    noteText: {
      flex: 1,
      fontSize: 13,
      lineHeight: 19,
      color: colors.label,
    },
    setupBlock: {
      marginTop: space.sm,
      borderRadius: radius.input,
      backgroundColor: colors.fillSecondary,
      overflow: 'hidden',
    },
    setupToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
      paddingVertical: 11,
      gap: 8,
    },
    setupToggleLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
    },
    setupToggleText: {
      fontSize: 13.5,
      fontWeight: '600',
      color: colors.label,
    },
    setupList: {
      paddingHorizontal: 12,
      paddingBottom: 12,
      paddingTop: 4,
      gap: 9,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
    },
    setupStepRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
    },
    setupStepNum: {
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: colors.tintSoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 1,
    },
    setupStepNumText: {
      fontSize: 11.5,
      fontWeight: '700',
      color: colors.tint,
    },
    setupStepText: {
      flex: 1,
      fontSize: 13,
      lineHeight: 20,
      color: colors.secondaryLabel,
    },
    presetChipsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    presetChip: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: radius.pill,
      backgroundColor: colors.fill,
    },
    presetChipSelected: {
      backgroundColor: colors.tintSoft,
    },
    presetChipText: {
      fontSize: 13,
      fontWeight: '500',
      color: colors.secondaryLabel,
    },
    presetChipTextSelected: {
      color: colors.tint,
      fontWeight: '700',
    },
    presetHintText: {
      fontSize: 12.5,
      lineHeight: 18,
      color: colors.secondaryLabel,
    },
    warningBox: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 7,
      backgroundColor: colors.warningSoft,
      borderRadius: radius.input,
      paddingHorizontal: 11,
      paddingVertical: 9,
    },
    warningText: {
      flex: 1,
      fontSize: 12.5,
      lineHeight: 18,
      color: colors.warning,
      fontWeight: '500',
    },
    sectionDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
      marginVertical: space.md,
    },
    fieldBlock: {
      gap: 8,
      marginBottom: space.sm,
    },
    fieldLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      flexWrap: 'wrap',
    },
    fieldLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.label,
    },
    maskedHint: {
      fontSize: 12,
      color: colors.secondaryLabel,
      fontFamily: Fonts.mono,
    },
    inputWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.fill,
      borderRadius: radius.input,
      paddingHorizontal: 13,
      minHeight: 44,
      minWidth: 0,
      overflow: 'hidden',
    },
    textInput: {
      flex: 1,
      minWidth: 0,
      fontSize: 15,
      color: colors.label,
      paddingVertical: 9,
    },
    eyeBtn: {
      padding: 4,
    },
    advancedBlock: {
      marginTop: 4,
      gap: 8,
    },
    advancedToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 6,
    },
    advancedToggleText: {
      fontSize: 13,
      fontWeight: '500',
      color: colors.secondaryLabel,
    },
    advancedInner: {
      gap: 6,
    },
    smallMuted: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    rememberRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingTop: 4,
    },
    rememberTitle: {
      fontSize: 14,
      color: colors.label,
    },
    modelInputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    fetchProminentBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
      paddingHorizontal: 12,
      minHeight: 44,
      borderRadius: radius.input,
      backgroundColor: colors.tintSoft,
    },
    fetchProminentText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.tint,
    },
    suggestedWrap: {
      gap: 6,
      marginTop: 2,
    },
    modelChips: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    modelChip: {
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: radius.pill,
      backgroundColor: colors.fillSecondary,
    },
    modelChipSelected: {
      backgroundColor: colors.tintSoft,
    },
    modelChipText: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
      fontFamily: Fonts.mono,
    },
    modelChipTextSelected: {
      color: colors.tint,
      fontWeight: '600',
    },
    errorNoteBox: {
      backgroundColor: colors.badSoft,
      borderRadius: radius.input,
      padding: 10,
    },
    errorNoteText: {
      fontSize: 13,
      lineHeight: 19,
      color: colors.bad,
    },
    fetchedBox: {
      marginTop: 4,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      overflow: 'hidden',
    },
    fetchedTop: {
      padding: 11,
      gap: 8,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    fetchedTitle: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    filterInput: {
      backgroundColor: colors.surface,
      borderRadius: radius.sm,
      paddingHorizontal: 10,
      paddingVertical: 6,
      fontSize: 13,
      color: colors.label,
    },
    fetchedList: {
      maxHeight: 200,
    },
    fetchedRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    fetchedRowSelected: {
      backgroundColor: colors.tintSoft,
    },
    fetchedRowText: {
      fontSize: 13,
      fontFamily: Fonts.mono,
      color: colors.label,
      flex: 1,
    },
    actionsStack: {
      gap: space.sm,
    },
    actionRow: {
      flexDirection: 'row',
      gap: space.sm,
    },
    activateTip: {
      fontSize: 12,
      color: colors.secondaryLabel,
      textAlign: 'center',
    },
    savedBanner: {
      marginTop: space.md,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      borderRadius: radius.input,
      paddingVertical: 9,
      paddingHorizontal: 12,
    },
    savedBannerText: {
      fontSize: 13.5,
      fontWeight: '600',
    },
    testLoadingBox: {
      marginTop: space.md,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    testResultBox: {
      marginTop: space.md,
      borderRadius: radius.input,
      padding: 13,
      gap: 5,
    },
    testTitle: {
      fontSize: 13.5,
      fontWeight: '600',
    },
    testOkReply: {
      fontSize: 13,
      lineHeight: 19,
      color: colors.label,
    },
    testErrMsg: {
      fontSize: 13,
      lineHeight: 19,
      color: colors.bad,
    },
    privacyFooter: {
      paddingHorizontal: space.md,
      paddingVertical: space.sm,
    },
    privacyFooterText: {
      fontSize: 12,
      lineHeight: 18,
      color: colors.secondaryLabel,
      textAlign: 'center',
    },
  });

/** 地址的协议 + 主机 + 端口，用来判断接口是否换了服务器 */
function originOf(url: string): string {
  return url.trim().match(/^[a-z][a-z0-9+.-]*:\/\/[^/?#]*/i)?.[0].toLowerCase() ?? url.trim().toLowerCase();
}
