import { useState } from 'react';
import { View } from 'react-native';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { AppText } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { formatDuration } from '@/lib/format';
import type { OnboardingAppCandidate } from '../default-apps';

const PRESET_MINUTES = [15, 30, 60, 120] as const;
const MIN_LIMIT_MINUTES = 1;
const MAX_LIMIT_MINUTES = 1440;

/** Props for the daily limit editor bottom sheet. */
export type EditLimitSheetProps = {
  app: OnboardingAppCandidate | null;
  onClose: () => void;
  onSave: (appId: string, limitMinutes: number) => void;
};

type SheetBodyProps = {
  app: OnboardingAppCandidate;
  onSave: (appId: string, limitMinutes: number) => void;
};

function EditLimitSheetBody({ app, onSave }: SheetBodyProps) {
  const isPresetInitial = (PRESET_MINUTES as readonly number[]).includes(
    app.limitMinutes,
  );
  const [selectedMinutes, setSelectedMinutes] = useState(app.limitMinutes);
  const [isCustomMode, setIsCustomMode] = useState(!isPresetInitial);
  const [customText, setCustomText] = useState(
    isPresetInitial ? '' : String(app.limitMinutes),
  );
  const [customError, setCustomError] = useState<string | undefined>(undefined);

  const handleSelectPreset = (minutes: number) => {
    setIsCustomMode(false);
    setCustomError(undefined);
    setSelectedMinutes(minutes);
  };

  const handleSelectCustom = () => {
    setIsCustomMode(true);
    setCustomError(undefined);
    if (!customText) {
      setCustomText(String(selectedMinutes));
    }
  };

  const handleConfirm = () => {
    if (!isCustomMode) {
      onSave(app.id, selectedMinutes);
      return;
    }

    const parsed = Number(customText.trim());
    if (
      !Number.isInteger(parsed) ||
      parsed < MIN_LIMIT_MINUTES ||
      parsed > MAX_LIMIT_MINUTES
    ) {
      setCustomError(
        `Masukkan angka bulat antara ${MIN_LIMIT_MINUTES} sampai ${MAX_LIMIT_MINUTES} menit.`,
      );
      return;
    }

    onSave(app.id, parsed);
  };

  return (
    <View style={{ gap: 16 }}>
      <View style={{ gap: 6 }}>
        <AppText variant="title">Batas {app.label}</AppText>
        <AppText variant="body" tone="muted">
          {app.averageMinutes > 0
            ? `Rata-ratamu ${formatDuration(app.averageMinutes)} sehari. Mulai dari yang realistis dulu.`
            : 'Belum terpakai minggu ini. Pilih batas harian yang nyaman buatmu.'}
        </AppText>
      </View>

      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Pilih durasi batas"
        style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}
      >
        {PRESET_MINUTES.map((minutes) => (
          <Chip
            key={minutes}
            testID={`limit-chip-${minutes}`}
            label={formatDuration(minutes)}
            selected={!isCustomMode && selectedMinutes === minutes}
            onPress={() => handleSelectPreset(minutes)}
          />
        ))}
        <Chip
          testID="limit-chip-custom"
          label="Lainnya"
          selected={isCustomMode}
          onPress={handleSelectCustom}
        />
      </View>

      {isCustomMode ? (
        <TextField
          inputTestID="limit-custom-input"
          label="Batas harian (menit)"
          placeholder="45"
          keyboardType="number-pad"
          value={customText}
          onChangeText={(next) => {
            setCustomError(undefined);
            setCustomText(next.replace(/[^0-9]/g, ''));
          }}
          error={customError}
          helperText="Isi antara 1 sampai 1440 menit."
        />
      ) : null}

      <Button
        testID="edit-limit-save-button"
        label="Simpan"
        variant="primary"
        onPress={handleConfirm}
      />
    </View>
  );
}

/** Bottom sheet for adjusting one app's daily minute limit using preset chips or custom input. */
export function EditLimitSheet({ app, onClose, onSave }: EditLimitSheetProps) {
  return (
    <BottomSheet
      testID="edit-limit-sheet"
      visible={Boolean(app)}
      onClose={onClose}
      accessibilityLabel={app ? `Ubah batas ${app.label}` : 'Ubah batas aplikasi'}
    >
      {app ? <EditLimitSheetBody key={app.id} app={app} onSave={onSave} /> : null}
    </BottomSheet>
  );
}
