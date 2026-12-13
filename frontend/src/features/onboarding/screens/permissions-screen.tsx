import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BellIcon,
  ChartBarHorizontalIcon,
  InfoIcon,
  MicrophoneIcon,
  type Icon,
} from 'phosphor-react-native';
import { useEffect, useRef, useState } from 'react';
import { AppState, Platform, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { AuthScreenLayout } from '@/features/auth/components/auth-screen-layout';
import { useToastStore } from '@/lib/toast.store';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { PermissionRow } from '../components/permission-row';
import {
  checkUsagePermission,
  openSystemPermissionSettings,
  requestPermissionByKind,
  type PermissionKind,
  type PermissionRequestOutcome,
  type PermissionState,
} from '../permissions-adapter';
import { ONBOARDING_APPS_QUERY_KEY } from '../use-onboarding-apps';

type PermissionConfig = {
  kind: PermissionKind;
  icon: Icon;
  title: string;
  description: string;
  required: boolean;
};

const USAGE_PERMISSION_QUERY_KEY = ['permissions', 'usage'] as const;

const PERMISSION_ITEMS: PermissionConfig[] = [
  {
    kind: 'usage',
    icon: ChartBarHorizontalIcon,
    title: 'Akses penggunaan',
    description:
      'Membaca menit pemakaian TikTok, Instagram, dan lainnya. Bukan isi, bukan pesan.',
    required: true,
  },
  {
    kind: 'notifications',
    icon: BellIcon,
    title: 'Notifikasi',
    description:
      'Kabar di 50%, 80%, dan 100% batas, plus pengingat pagi dan malam.',
    required: false,
  },
  {
    kind: 'microphone',
    icon: MicrophoneIcon,
    title: 'Mikrofon',
    description:
      'Untuk cerita rencana dan rekap. Rekaman dihapus setelah disimpan. Nanti juga bisa.',
    required: false,
  },
];

/** Props for the Izin permissions onboarding screen. */
export type PermissionsScreenProps = {
  onBack: () => void;
  onContinue: () => void;
  requestPermission?: (
    kind: PermissionKind,
  ) => Promise<PermissionRequestOutcome>;
  checkUsageGranted?: () => Promise<boolean>;
};

/** Onboarding step asking for usage access, notifications, and microphone with clear reasons. */
export function PermissionsScreen({
  onBack,
  onContinue,
  requestPermission = requestPermissionByKind,
  checkUsageGranted = checkUsagePermission,
}: PermissionsScreenProps) {
  const colors = useThemeColors();
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);
  const awaitingUsageReturnRef = useRef(false);
  const [statuses, setStatuses] = useState<
    Record<PermissionKind, PermissionState>
  >({
    usage: 'ask',
    notifications: 'ask',
    microphone: 'ask',
  });

  const initialUsageQuery = useQuery({
    queryKey: USAGE_PERMISSION_QUERY_KEY,
    queryFn: checkUsageGranted,
    enabled: Platform.OS === 'android',
  });

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active' || !awaitingUsageReturnRef.current) {
        return;
      }
      awaitingUsageReturnRef.current = false;

      void (async () => {
        const granted = await checkUsageGranted();
        const resolvedStatus: PermissionState = granted ? 'granted' : 'denied';
        setStatuses((current) => ({ ...current, usage: resolvedStatus }));
        if (granted) {
          await queryClient.invalidateQueries({
            queryKey: ONBOARDING_APPS_QUERY_KEY,
          });
        }
      })();
    });

    return () => {
      subscription?.remove();
    };
  }, [checkUsageGranted, queryClient]);

  const usageStatus: PermissionState =
    statuses.usage === 'ask' && initialUsageQuery.data === true
      ? 'granted'
      : statuses.usage;

  const effectiveStatuses: Record<PermissionKind, PermissionState> = {
    ...statuses,
    usage: usageStatus,
  };

  const usageGranted = effectiveStatuses.usage === 'granted';
  const usageDenied = effectiveStatuses.usage === 'denied';

  const handleRequest = async (kind: PermissionKind) => {
    if (kind === 'usage') {
      awaitingUsageReturnRef.current = true;
    }

    const outcome = await requestPermission(kind);
    if (outcome === 'pending') {
      showToast('Aktifkan Luang di Akses penggunaan, lalu kembali');
      return;
    }

    if (kind === 'usage') {
      awaitingUsageReturnRef.current = false;
      if (outcome === 'granted') {
        void queryClient.invalidateQueries({
          queryKey: ONBOARDING_APPS_QUERY_KEY,
        });
      }
    }
    setStatuses((current) => ({ ...current, [kind]: outcome }));
  };

  const handleOpenSettings = async (kind: PermissionKind) => {
    if (kind === 'usage') {
      awaitingUsageReturnRef.current = true;
    }
    showToast('Membuka pengaturan Android');
    await openSystemPermissionSettings(kind);
  };

  return (
    <AuthScreenLayout
      testID="permissions-screen"
      stepTitle="Langkah 3 dari 4"
      onBack={onBack}
      footer={
        <Button
          testID="permissions-continue-button"
          label={usageDenied ? 'Lanjut tanpa akses' : 'Lanjut'}
          variant={usageGranted ? 'primary' : 'tonal'}
          onPress={onContinue}
        />
      }
    >
      <View style={{ gap: 8 }}>
        <AppText variant="title" accessibilityRole="header">
          Biar Luang bisa bantu
        </AppText>
        <AppText variant="body" tone="muted">
          Tiga izin, masing-masing untuk satu hal. Bisa dicabut kapan saja.
        </AppText>
      </View>

      {usageDenied ? (
        <View
          testID="permissions-denied-notice"
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 12,
            padding: 16,
            borderRadius: RADII.md,
            backgroundColor: colors.surface2,
          }}
        >
          <InfoIcon size={22} weight="fill" color={colors.warn} />
          <View style={{ flex: 1, gap: 4 }}>
            <AppText variant="callout">
              Tanpa akses penggunaan, bar batas tidak bisa jalan
            </AppText>
            <AppText variant="footnote" tone="muted">
              Luang hanya membaca berapa menit tiap aplikasi dibuka. Kamu bisa lanjut
              dulu dan mengizinkan nanti dari Atur.
            </AppText>
          </View>
        </View>
      ) : null}

      <View style={{ gap: 10 }}>
        {PERMISSION_ITEMS.map((item) => (
          <PermissionRow
            key={item.kind}
            kind={item.kind}
            icon={item.icon}
            title={item.title}
            description={item.description}
            required={item.required}
            status={effectiveStatuses[item.kind]}
            onRequest={() => {
              void handleRequest(item.kind);
            }}
            onOpenSettings={() => {
              void handleOpenSettings(item.kind);
            }}
          />
        ))}
      </View>
    </AuthScreenLayout>
  );
}
