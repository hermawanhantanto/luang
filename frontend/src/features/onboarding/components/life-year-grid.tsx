import { View } from 'react-native';
import { AppText } from '@/components/ui/text';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

const COLUMNS = 12;

/** Props for the 72-square life-in-years grid on Sisa waktu. */
export type LifeYearGridProps = {
  livedYears: number;
  totalYears: number;
};

/** Renders one square per year (12 columns) showing lived, current, and remaining years. */
export function LifeYearGrid({ livedYears, totalYears }: LifeYearGridProps) {
  const colors = useThemeColors();
  const clampedLived = Math.max(0, Math.min(livedYears, totalYears - 1));
  const remainingYears = Math.max(0, totalYears - clampedLived - 1);
  const rowCount = Math.ceil(totalYears / COLUMNS);
  const rows = Array.from({ length: rowCount }, (_, rowIndex) => rowIndex);

  return (
    <View style={{ gap: 14 }}>
      <View
        testID="life-year-grid"
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${clampedLived} dari ${totalYears} tahun sudah dijalani`}
        style={{ gap: 6 }}
      >
        {rows.map((rowIndex) => {
          const cells = Array.from({ length: COLUMNS }, (_, colIndex) => {
            const yearIndex = rowIndex * COLUMNS + colIndex;
            if (yearIndex >= totalYears) {
              return <View key={`empty-${colIndex}`} style={{ flex: 1, aspectRatio: 1 }} />;
            }

            const isLived = yearIndex < clampedLived;
            const isNow = yearIndex === clampedLived;

            return (
              <View
                key={`year-${yearIndex}`}
                testID={isNow ? 'life-cell-now' : undefined}
                style={{
                  flex: 1,
                  aspectRatio: 1,
                  borderRadius: RADII.xs,
                  backgroundColor: isNow
                    ? colors.primary
                    : isLived
                      ? colors.text
                      : 'transparent',
                  borderWidth: isLived ? 0 : 1.5,
                  borderColor: isNow ? colors.text : colors.control,
                }}
              />
            );
          });

          return (
            <View
              key={`row-${rowIndex}`}
              style={{ flexDirection: 'row', gap: 6 }}
            >
              {cells}
            </View>
          );
        })}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View
            style={{
              width: 12,
              height: 12,
              borderRadius: RADII.xs,
              backgroundColor: colors.text,
            }}
          />
          <AppText variant="footnote" tone="muted">
            {clampedLived} tahun dijalani
          </AppText>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View
            style={{
              width: 12,
              height: 12,
              borderRadius: RADII.xs,
              backgroundColor: colors.primary,
            }}
          />
          <AppText variant="footnote" tone="muted">
            Sekarang
          </AppText>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View
            style={{
              width: 12,
              height: 12,
              borderRadius: RADII.xs,
              borderWidth: 1.5,
              borderColor: colors.control,
            }}
          />
          <AppText variant="footnote" tone="muted">
            {remainingYears} tahun lagi
          </AppText>
        </View>
      </View>
    </View>
  );
}
