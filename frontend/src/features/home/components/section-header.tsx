import { Pressable, View } from 'react-native';
import { AppText } from '@/components/ui/text';

/** Props for a Home section title with an optional link or trailing text. */
export type SectionHeaderProps = {
  title: string;
  trailing?: string;
  actionLabel?: string;
  actionTestID?: string;
  onAction?: () => void;
};

/** Section title such as "Batas hari ini" with "Ubah" on the right. */
export function SectionHeader({ title, trailing, actionLabel, actionTestID, onAction }: SectionHeaderProps) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 }}>
      <AppText variant="headline" accessibilityRole="header">
        {title}
      </AppText>
      {actionLabel && onAction ? (
        <Pressable
          testID={actionTestID}
          accessibilityRole="link"
          onPress={onAction}
          hitSlop={12}
          style={{ minHeight: 48, justifyContent: 'center' }}
        >
          <AppText variant="callout" tone="primaryInk">
            {actionLabel}
          </AppText>
        </Pressable>
      ) : trailing ? (
        <AppText variant="footnote" tone="muted">
          {trailing}
        </AppText>
      ) : null}
    </View>
  );
}
