import { View } from 'react-native';
import { AppText } from '@/components/ui/text';
import { LimitRow } from '@/features/limits/components/limit-row';
import { UsageAccessNotice } from '@/features/limits/components/usage-access-notice';
import type { LimitRowModel, UsageSource } from '@/features/limits/types';
import { SectionHeader } from './section-header';

/** Props for the "Batas hari ini" section. */
export type LimitsSectionProps = {
  rows: LimitRowModel[];
  iconsByPackage: Record<string, string | null>;
  usageSource: UsageSource | undefined;
  onEdit: () => void;
  onOpenUsageAccess: () => void;
};

/** Today's limited apps with usage bars, and a notice when usage is not real yet. */
export function LimitsSection({ rows, iconsByPackage, usageSource, onEdit, onOpenUsageAccess }: LimitsSectionProps) {
  return (
    <View testID="limits-section" style={{ gap: 8 }}>
      <SectionHeader title="Batas hari ini" actionLabel="Ubah" actionTestID="limits-edit-link" onAction={onEdit} />
      {usageSource ? <UsageAccessNotice source={usageSource} onOpenSettings={onOpenUsageAccess} /> : null}
      {rows.length === 0 ? (
        <AppText variant="footnote" tone="muted">
          Belum ada aplikasi yang dibatasi.
        </AppText>
      ) : (
        rows.map((row) => <LimitRow key={row.id} row={row} iconUri={iconsByPackage[row.packageName]} />)
      )}
    </View>
  );
}
