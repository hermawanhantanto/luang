import { WarningCircleIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { AuthScreenLayout } from '@/features/auth/components/auth-screen-layout';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AppLimitRow } from '../components/app-limit-row';
import { EditLimitSheet } from '../components/edit-limit-sheet';
import {
  DEFAULT_ONBOARDING_APPS,
  type OnboardingAppCandidate,
} from '../default-apps';
import { createAppsSchema } from '../schemas';
import {
  getSaveAppLimitsErrorMessage,
  useSaveAppLimitsMutation,
} from '../use-save-app-limits';

/** Props for the Batas aplikasi onboarding screen. */
export type LimitsSetupScreenProps = {
  onBack: () => void;
  initialApps?: OnboardingAppCandidate[];
};

/** Final onboarding step letting users pick apps and daily limits via POST /api/apps. */
export function LimitsSetupScreen({
  onBack,
  initialApps = DEFAULT_ONBOARDING_APPS,
}: LimitsSetupScreenProps) {
  const colors = useThemeColors();
  const saveLimitsMutation = useSaveAppLimitsMutation();
  const [apps, setApps] = useState<OnboardingAppCandidate[]>(initialApps);
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const selectedApps = apps.filter((app) => app.enabled);
  const selectedCount = selectedApps.length;
  const editingApp = apps.find((app) => app.id === editingAppId) ?? null;
  const isSubmitting = saveLimitsMutation.isPending;

  const handleToggle = (appId: string, enabled: boolean) => {
    setSubmitError(null);
    setApps((current) =>
      current.map((item) =>
        item.id === appId ? { ...item, enabled } : item,
      ),
    );
  };

  const handleSaveEditedLimit = (appId: string, limitMinutes: number) => {
    setSubmitError(null);
    setApps((current) =>
      current.map((item) =>
        item.id === appId ? { ...item, limitMinutes } : item,
      ),
    );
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

  const buttonLabel =
    selectedCount > 0 ? `Simpan ${selectedCount} batas` : 'Pilih minimal 1 aplikasi';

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

      <EditLimitSheet
        app={editingApp}
        onClose={() => setEditingAppId(null)}
        onSave={handleSaveEditedLimit}
      />
    </AuthScreenLayout>
  );
}
