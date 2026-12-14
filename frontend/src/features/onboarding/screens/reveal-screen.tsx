import { View } from 'react-native';
import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { AuthScreenLayout } from '@/features/auth/components/auth-screen-layout';
import { useSessionStore } from '@/features/auth/session.store';
import { formatIndonesianNumber } from '@/lib/format';
import { FONTS } from '@/theme/tokens';
import { LifeYearGrid } from '../components/life-year-grid';
import { useOnboardingDraftStore } from '../draft.store';
import {
  calculateAgeYears,
  calculateRemainingAwakeHours,
  DEFAULT_TARGET_AGE,
  formatRemainingYearsMonths,
} from '../life-hours';

const FALLBACK_BIRTH_DATE = '2001-03-14';

/** Props for the Sisa waktu balance reveal screen. */
export type RevealScreenProps = {
  onBack: () => void;
  onContinue: () => void;
};

/** Displays the user's remaining awake hours and 72-year life grid after PATCH /api/me. */
export function RevealScreen({ onBack, onContinue }: RevealScreenProps) {
  const user = useSessionStore((state) => state.user);
  const draftBirthDate = useOnboardingDraftStore((state) => state.birthDate);
  const draftAwakeHours = useOnboardingDraftStore((state) => state.awakeHours);

  const isoBirthDate = user?.dateOfBirth ?? draftBirthDate ?? FALLBACK_BIRTH_DATE;
  const remainingHours =
    user?.remainingHours ??
    (user?.dateOfBirth
      ? calculateRemainingAwakeHours(user.dateOfBirth)
      : draftAwakeHours);
  const formattedHours = formatIndonesianNumber(remainingHours);
  const livedYears = calculateAgeYears(isoBirthDate);
  const remainingLabel = formatRemainingYearsMonths(
    isoBirthDate,
    new Date(),
    DEFAULT_TARGET_AGE,
  );

  return (
    <AuthScreenLayout
      testID="reveal-screen"
      stepTitle="Langkah 1 dari 4"
      onBack={onBack}
      footer={
        <View style={{ gap: 12 }}>
          <AppText variant="headline">Mau dipakai buat apa?</AppText>
          <Button
            testID="reveal-continue-button"
            label="Lanjut"
            variant="primary"
            onPress={onContinue}
          />
        </View>
      }
    >
      <View style={{ gap: 12, paddingTop: 12 }}>
        <AppText variant="caption" tone="muted">
          Sisa waktu sadarmu
        </AppText>

        <View
          accessible
          accessibilityLabel={`Sisa waktu sadarmu ${formattedHours} jam`}
          style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}
        >
          <AppText
            testID="reveal-hours-value"
            variant="balance"
            tone="default"
            tabular
            style={{ fontSize: 54, lineHeight: 56 }}
          >
            {formattedHours}
          </AppText>
          <AppText
            variant="headline"
            tone="default"
            style={{ fontFamily: FONTS.displayBold }}
          >
            jam
          </AppText>
        </View>

        <AppText variant="body" tone="muted" style={{ marginBottom: 8 }}>
          Sekitar {remainingLabel}, kalau kamu tidur 8 jam sehari dan hidup sampai{' '}
          {DEFAULT_TARGET_AGE} tahun, rata-rata orang Indonesia menurut BPS.
        </AppText>

        <LifeYearGrid
          livedYears={livedYears}
          totalYears={DEFAULT_TARGET_AGE}
        />
      </View>
    </AuthScreenLayout>
  );
}
