import { router } from 'expo-router';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { isoWeekday } from '@/features/activities/add-activity.helpers';
import { ActivityActionsSheet } from '@/features/activities/components/activity-actions-sheet';
import { AddActivitySheet } from '@/features/activities/components/add-activity-sheet';
import { TickActivitySheet } from '@/features/activities/components/tick-activity-sheet';
import type { TodayActivity } from '@/features/activities/types';
import { useUntickActivity } from '@/features/activities/use-untick-activity';
import { openUsageAccess } from '@/features/limits/usage-source';
import { formatLongDate } from '@/lib/format';
import { useThemeColors } from '@/theme/use-theme-colors';
import { ActivitiesSection } from '../components/activities-section';
import { BalanceCard } from '../components/balance-card';
import { FreezeNotice } from '../components/freeze-notice';
import { GoalPills } from '../components/goal-pills';
import { HomeError } from '../components/home-error';
import { HomeHeader } from '../components/home-header';
import { HomeSkeleton } from '../components/home-skeleton';
import { LimitsSection } from '../components/limits-section';
import { VoiceFab } from '../components/voice-fab';
import { buildGreeting, describeLifeLeft, formatLifeLeft, getDayPart } from '../home.helpers';
import { useHomeData } from '../use-home-data';
import { useHomeUiStore } from '../ui.store';

/** Props for the Home screen; `now` is injectable so tests can pin the clock. */
export type HomeScreenProps = {
  now?: Date;
};

/** Beranda: awake-hours balance, streak conditions, today's app limits and activities, and the voice button. */
export function HomeScreen({ now = new Date() }: HomeScreenProps) {
  const colors = useThemeColors();
  const hideBalance = useHomeUiStore((state) => state.hideBalance);
  const toggleBalance = useHomeUiStore((state) => state.toggleBalance);
  const activeSheet = useHomeUiStore((state) => state.activeSheet);
  const openSheet = useHomeUiStore((state) => state.openSheet);
  const closeSheet = useHomeUiStore((state) => state.closeSheet);
  const home = useHomeData(now);
  const untick = useUntickActivity();

  const dayPart = getDayPart(now);
  const remainingHours = home.profile?.remainingHours ?? null;
  const lifeLeft =
    remainingHours === null ? null : describeLifeLeft(remainingHours, home.profile?.dateOfBirth, now);

  const openVoice = () => {
    router.push(dayPart === 'night' ? '/voice/recap' : '/voice/plan');
  };

  const checkActivity = (activity: TodayActivity) => {
    if (activity.status === 'DONE') {
      untick(activity);
      return;
    }
    openSheet({ kind: 'tick', activityId: activity.id });
  };

  const tickingId = activeSheet?.kind === 'tick' ? activeSheet.activityId : null;
  const ticking =
    home.activities.find((activity) => activity.id === tickingId && activity.status === 'PLANNED') ?? null;
  const actionsId = activeSheet?.kind === 'actions' ? activeSheet.activityId : null;
  const actionsFor = home.activities.find((activity) => activity.id === actionsId) ?? null;
  const showContent = !home.isError && !home.isLoading;

  return (
    <SafeAreaView testID="home-screen" edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 104, gap: 20 }}
        refreshControl={
          <RefreshControl refreshing={home.isRefreshing} onRefresh={home.refetch} tintColor={colors.textMuted} />
        }
      >
        <HomeHeader dateLabel={formatLongDate(now)} greeting={buildGreeting(dayPart, home.profile?.name)} />

        {home.isError ? <HomeError onRetry={home.refetch} /> : null}
        {!home.isError && home.isLoading ? <HomeSkeleton /> : null}

        {showContent ? (
          <>
            <BalanceCard
              remainingHours={remainingHours}
              lifeLeftText={lifeLeft ? formatLifeLeft(lifeLeft) : null}
              hidden={hideBalance}
              spend={home.spend}
              onToggleHidden={toggleBalance}
            />
            <GoalPills
              stars={home.starProgress}
              safeLimits={home.safeLimitCount}
              totalLimits={home.limitRows.length}
              limitsKnown={home.limitsKnown}
            />
            {home.hasOverLimit ? <FreezeNotice /> : null}
            <View style={{ gap: 20 }}>
              <LimitsSection
                rows={home.limitRows}
                iconsByPackage={home.iconsByPackage}
                usageSource={home.usageSource}
                onEdit={() => router.navigate('/settings')}
                onOpenUsageAccess={() => {
                  void openUsageAccess();
                }}
              />
              <ActivitiesSection
                activities={home.activities}
                stars={home.starProgress}
                onPlan={openVoice}
                onAdd={() => openSheet({ kind: 'add-activity' })}
                onCheck={checkActivity}
                onOpen={(activity) => openSheet({ kind: 'actions', activityId: activity.id })}
              />
            </View>
          </>
        ) : null}
      </ScrollView>

      {showContent ? <VoiceFab dayPart={dayPart} onPress={openVoice} /> : null}

      <AddActivitySheet
        visible={activeSheet?.kind === 'add-activity'}
        today={isoWeekday(now)}
        onClose={closeSheet}
      />

      <TickActivitySheet activity={ticking} activities={home.activities} onClose={closeSheet} />

      <ActivityActionsSheet activity={actionsFor} onClose={closeSheet} />
    </SafeAreaView>
  );
}
