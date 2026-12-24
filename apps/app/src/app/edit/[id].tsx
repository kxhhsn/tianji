import { BirthInputForm } from '@/components/BirthInputForm';
import { PageScrollView } from '@/components/InkUI';
import { EmptyState, LevelSeal, LoadingState } from '@/components/ui';
import { useProfile } from '@/lib/bazi';
import { useT } from '@/lib/i18n';
import { useProfilesHydrated, useProfilesStore } from '@/store/profiles';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';

export default function EditProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useT();
  const hydrated = useProfilesHydrated();
  const profile = useProfile(id);
  const updateProfile = useProfilesStore((s) => s.updateProfile);

  if (!hydrated) {
    return <LoadingState fullScreen label={t('editProfile.loading')} />;
  }

  if (!profile) {
    return (
      <PageScrollView>
        <EmptyState
          icon={
            <LevelSeal
              text={t('editProfile.notFoundSeal')}
              tone="neutral"
              variant="outline"
              size="lg"
            />
          }
          title={t('editProfile.notFoundTitle')}
          description={t('editProfile.notFoundDesc')}
          actionTitle={t('common.backToCharts')}
          onAction={() => router.replace('/charts')}
        />
      </PageScrollView>
    );
  }

  return (
    <PageScrollView>
      <BirthInputForm
        key={profile.id}
        initialValue={profile.input}
        submitLabel={t('form.submitEdit')}
        onSubmit={(input) => {
          updateProfile(profile.id, input);
          // 从命盘页进来的就回到那一页（用 replace 会叠出两个命盘页，返回时先看到旧的）；不是的话打开命盘页
          router.dismissTo(`/chart/${profile.id}`);
        }}
      />
    </PageScrollView>
  );
}
