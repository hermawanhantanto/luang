import { InfoIcon, WarningCircleIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { AuthScreenLayout } from '@/features/auth/components/auth-screen-layout';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AppLimitRow } from '../components/app-limit-row';
import { AppLimitSkeletonList } from '../components/app-limit-skeleton-list';
import { EditLimitSheet } from '../components/edit-limit-sheet';
import type { OnboardingAppCandidate } from '../default-apps';
import { createAppsSchema } from '../schemas';
import { useOnboardingAppsQuery } from '../use-onboarding-apps';
import {
  getSaveAppLimitsErrorMessage,
  useSaveAppLimitsMutation,
} from '../use-save-app-limits';

type AppUserOverride = {
  enabled?: boolean;
  limitMinutes?: number;
};

/** Props for the Batas aplikasi onboarding screen. */
export type LimitsSetupScreenProps = {
  onBack: () => void;
  initialApps?: OnboardingAppCandidate[];
};

/** Final onboarding step letting users pick apps and daily limits via POST /api/apps. */
export function LimitsSetupScreen({
  onBack,
  initialApps,
}: LimitsSetupScreenProps) {
  const colors = useThemeColors();
  const saveLimitsMutation = useSaveAppLimitsMutation();
  const onboardingAppsQuery = useOnboardingAppsQuery(initialApps === undefined);
  const [overrides, setOverrides] = useState<Record<string, AppUserOverride>>(
    {},
  );
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isLoadingApps =
    initialApps === undefined && onboardingAppsQuery.isLoading;
  const baseApps = initialApps ?? onboardingAppsQuery.data?.apps ?? [];
  const showingAndroidFallback =
    initialApps === undefined &&
    Platform.OS === 'android' &&
    onboardingAppsQuery.data?.source === 'fallback';

  const apps = baseApps.map((app) => {
    const override = overrides[app.id];
    if (!override) {
      return app;
    }
    return {
      ...app,
      enabled: override.enabled ?? app.enabled,
      limitMinutes: override.limitMinutes ?? app.limitMinutes,
    };
  });

  const selectedApps = apps.filter((app) => app.enabled);
  const selectedCount = selectedApps.length;
  const editingApp = apps.find((app) => app.id === editingAppId) ?? null;
  const isSubmitting = saveLimitsMutation.isPending;

  const handleToggle = (appId: string, enabled: boolean) => {
    setSubmitError(null);
    setOverrides((current) => ({
      ...current,
      [appId]: { ...current[appId], enabled },
    }));
  };

  const handleSaveEditedLimit = (appId: string, limitMinutes: number) => {
    setSubmitError(null);
    setOverrides((current) => ({
      ...current,
      [appId]: { ...current[appId], limitMinutes },
    }));
    setEditingAppId(null);
  };

  const handleSubmit = () => {
    setSubmitError(null);
    const payload = {
      apps: selectedApps.map((app) => ({
        packageName: app.packageName,
        label: app.label,
        limitMinutes: app.limitMinutes,
      })),
    };

    const parsed = createAppsSchema.safeParse(payload);
    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message ??
        'Pilih minimal 1 aplikasi untuk dibatasi.';
      setSubmitError(firstIssue);
      return;
    }

    saveLimitsMutation.mutate(parsed.data, {
      onError: (error) => {
        const message = getSaveAppLimitsErrorMessage(error);
        setSubmitError(message);
      },
    });
  };

  const buttonLabel = isLoadingApps
    ? 'Memuat aplikasi...'
    : selectedCount > 0
      ? `Simpan ${selectedCount} batas`
      : 'Pilih minimal 1 aplikasi';

  return (
    <AuthScreenLayout
      testID="limits-setup-screen"
      stepTitle="Langkah 4 dari 4"
      onBack={onBack}
      footer={
        <View style={{ gap: 10 }}>
          {submitError ? (
            <View
              testID="limits-submit-error"
              accessibilityRole="alert"
              style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6 }}
            >
              <View style={{ marginTop: 1 }}>
                <WarningCircleIcon size={16} weight="fill" color={colors.danger} />
              </View>
              <AppText variant="footnote" tone="danger" style={{ flex: 1 }}>
                {submitError}
              </AppText>
            </View>
          ) : null}

          <Button
            testID="limits-submit-button"
            label={buttonLabel}
            loadingLabel="Menyimpan batas..."
            variant={selectedCount > 0 || isSubmitting ? 'primary' : 'tonal'}
            loading={isSubmitting}
            disabled={isLoadingApps}
            onPress={handleSubmit}
          />
        </View>
      }
    >
      <View style={{ gap: 8 }}>
        <AppText variant="title" accessibilityRole="header">
          Aplikasi mana yang mau dibatasi?
        </AppText>
        <AppText variant="body" tone="muted">
          Diurutkan dari yang paling lama kamu pakai minggu ini. Batasnya bisa diubah
          kapan saja.
        </AppText>
      </View>

      {showingAndroidFallback ? (
        <View
          testID="limits-fallback-notice"
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 10,
            padding: 14,
            borderRadius: RADII.md,
            backgroundColor: colors.surface2,
          }}
        >
          <InfoIcon size={20} weight="fill" color={colors.textMuted} />
          <AppText variant="footnote" tone="muted" style={{ flex: 1 }}>
            Akses penggunaan belum aktif, jadi daftar ini masih contoh. Kamu tetap bisa
            pilih dan ubah batasnya.
          </AppText>
        </View>
      ) : null}

      {isLoadingApps ? (
        <AppLimitSkeletonList />
      ) : (
        <View style={{ gap: 10 }}>
          {apps.map((app) => (
            <AppLimitRow
              key={app.id}
              app={app}
              disabled={isSubmitting}
              onToggle={handleToggle}
              onEditLimit={(appId) => setEditingAppId(appId)}
            />
          ))}
        </View>
      )}

      <EditLimitSheet
        app={editingApp}
        onClose={() => setEditingAppId(null)}
        onSave={handleSaveEditedLimit}
      />
    </AuthScreenLayout>
  );
}
