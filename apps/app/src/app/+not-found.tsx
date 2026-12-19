import { PageScrollView } from '@/components/InkUI';
import { EmptyState, LevelSeal } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { Stack, router } from 'expo-router';
import React from 'react';

/** 地址没有对应页面（网页版输错链接、旧链接）：替换 Expo Router 默认的英文开发者页面 */
export default function NotFoundScreen() {
  const t = useT();
  return (
    <>
      <Stack.Screen options={{ title: t('notFound.title') }} />
      <PageScrollView>
        <EmptyState
          icon={<LevelSeal text="?" tone="neutral" variant="outline" size="lg" />}
          title={t('notFound.title')}
          description={t('notFound.desc')}
          actionTitle={t('common.backHome')}
          onAction={() => router.replace('/')}
        />
      </PageScrollView>
    </>
  );
}
