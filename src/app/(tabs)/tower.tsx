import { useEffect, useRef, useMemo, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Text,
  Dimensions,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTower, useGroups } from '@/hooks/queries/useTower';
import { useAuthStore } from '@/stores/authStore';
import TowerScreenContent from '@/components/domain/Tower/TowerScreenContent';
import DistrictSelector from '@/components/domain/Tower/DistrictSelector';
import GlossyCard, { GlossyCardStatus } from '@/components/domain/Tower/GlossyCard';
import DraggableTodayStack from '@/components/domain/Tower/DraggableTodayStack';
import { User, GroupStep } from '@/types/domain';
import { AxiosError } from 'axios';
import {
  createProgressLog,
  discardProgressLog,
} from '@/services/api/progressLogs';

const SCREEN_WIDTH = Dimensions.get('window').width;

// DESIGN_SYSTEM: Clay palette only
const PRIMARY = '#8B5CF6';
const SUCCESS = '#10B981';
const ROSE = '#FF4D6D';
const SLATE_100 = '#F1F5F9';

// Mock neighbors for carousel (unchanged)
const mockNeighborA: { user: User; steps: GroupStep[]; integrity: number } = {
  user: {
    id: 2,
    email: 'alex@example.com',
    username: 'Alex Morgan',
    avatar_url: null,
  },
  steps: [
    { id: 6, title: 'W6: Journal', position: 6, status: 'pending', requirements: {} },
    { id: 5, title: 'W5: Workout', position: 5, status: 'missed', requirements: {} },
    { id: 4, title: 'W4: Cold Shower', position: 4, status: 'missed', requirements: {} },
    { id: 3, title: 'W3: Diet', position: 3, status: 'missed', requirements: {} },
    { id: 2, title: 'W2: Reading', position: 2, status: 'completed', requirements: {} },
    { id: 1, title: 'W1: Meditation', position: 1, status: 'completed', requirements: {} },
  ],
  integrity: 15.0,
};

const mockNeighborB: { user: User; steps: GroupStep[]; integrity: number } = {
  user: {
    id: 3,
    email: 'sarah@example.com',
    username: 'Sarah Kim',
    avatar_url: null,
  },
  steps: [
    { id: 6, title: 'W6: Journal', position: 6, status: 'pending', requirements: {} },
    { id: 5, title: 'W5: Workout', position: 5, status: 'completed', requirements: {} },
    { id: 4, title: 'W4: Cold Shower', position: 4, status: 'completed', requirements: {} },
    { id: 3, title: 'W3: Diet', position: 3, status: 'completed', requirements: {} },
    { id: 2, title: 'W2: Reading', position: 2, status: 'completed', requirements: {} },
    { id: 1, title: 'W1: Meditation', position: 1, status: 'completed', requirements: {} },
  ],
  integrity: 92.0,
};

function stepToGlossyStatus(s: GroupStep): GlossyCardStatus {
  if (s.status === 'pending') return 'new';
  if (s.status === 'completed') return 'completed';
  return 'critical';
}

function stepToDots(s: GroupStep): string[] {
  const arr: string[] = [];
  const todayDayIndex = new Date().getDay(); // 0 = Sun, 1 = Mon, ... 6 = Sat
  for (let i = 0; i < 7; i++) {
    if (s.status === 'completed') {
      // Only today's dot as checked (the day you logged), not all previous days
      arr.push(i === todayDayIndex ? SUCCESS : SLATE_100);
    } else if (s.status === 'missed') arr.push(i < 2 ? '#FECDD3' : i === 2 ? SUCCESS : '#FECDD3');
    else arr.push(i < 3 ? SUCCESS : i === 3 ? ROSE : i === 4 ? '#FFFFFF' : '#6D28D9');
  }
  return arr;
}

export default function TowerScreen() {
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);

  const queryClient = useQueryClient();
  const groupsQuery = useGroups();
  const towerQuery = useTower(selectedGroupId);
  const scrollX = useRef(new Animated.Value(SCREEN_WIDTH)).current;

  const createLogMutation = useMutation({
    mutationFn: (body: { group_step_id: number; value: number }) =>
      createProgressLog({ ...body, occurred_at: new Date().toISOString() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tower'] });
    },
  });

  const discardLogMutation = useMutation({
    mutationFn: (progressLogId: number) => discardProgressLog(progressLogId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tower'] });
    },
  });

  const groups = groupsQuery.data ?? [];
  const data = towerQuery.data;
  const isLoading = towerQuery.isLoading || (data == null && groupsQuery.data != null && groups.length > 0 && selectedGroupId === null);
  const error = towerQuery.error;

  // When tower loads with no selection, select first group so selector is in sync
  useEffect(() => {
    if (data?.group && selectedGroupId === null) {
      setSelectedGroupId(data.group.id);
    }
  }, [data?.group?.id, selectedGroupId]);

  useEffect(() => {
    if (error && error instanceof AxiosError && error.response?.status === 401) {
      logout().then(() => router.replace('/(auth)/sign-in'));
    }
  }, [error, logout, router]);

  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false }
  );

  const {
    user,
    group,
    steps,
    integrityScore,
    baseTowers,
    towerData,
    initialScrollIndex,
  } = useMemo(() => {
    if (!data) {
      return {
        user: null,
        group: null,
        steps: [],
        integrityScore: 0,
        baseTowers: [],
        towerData: [],
        initialScrollIndex: 0,
      };
    }
    const { user: u, group: g, steps: s } = data;
    const integrityScore = parseFloat(g.integrity_score);
    const baseTowers = [
      { ...mockNeighborA, id: 'neighbor-a' },
      { user: u, steps: s, integrity: integrityScore, id: 'my-tower' },
      { ...mockNeighborB, id: 'neighbor-b' },
    ];
    const towerData = Array(100)
      .fill(baseTowers)
      .flat()
      .map((tower, idx) => ({ ...tower, id: `${tower.id}-${idx}` }));
    const initialScrollIndex = Math.floor(towerData.length / 2);
    return {
      user: u,
      group: g,
      steps: s,
      integrityScore,
      baseTowers,
      towerData,
      initialScrollIndex,
    };
  }, [data]);

  useEffect(() => {
    if (towerData.length > 0) {
      scrollX.setValue(initialScrollIndex * SCREEN_WIDTH);
    }
  }, [initialScrollIndex, scrollX, towerData.length]);

  const stepsSorted = useMemo(
    () => [...steps].sort((a, b) => b.position - a.position),
    [steps]
  );

  const onStepAction = useCallback(
    (step: GroupStep) => {
      if (step.status === 'completed' && step.today_log_id != null) {
        discardLogMutation.mutate(step.today_log_id);
      } else if (step.status !== 'completed') {
        createLogMutation.mutate({ group_step_id: step.id, value: 1 });
      }
    },
    [createLogMutation, discardLogMutation]
  );

  const isActionPending =
    createLogMutation.isPending || discardLogMutation.isPending;

  if (towerQuery.isLoading && !data) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={PRIMARY} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || (!data && groups.length === 0)) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>
            {error instanceof AxiosError && error.response?.status === 401
              ? 'Session expired. Sign in again.'
              : 'Failed to load tower data'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={PRIMARY} />
        </View>
      </SafeAreaView>
    );
  }

  const getItemLayout = (_: unknown, index: number) => ({
    length: SCREEN_WIDTH,
    offset: SCREEN_WIDTH * index,
    index,
  });

  const renderCarouselItem = ({
    item,
    index,
  }: {
    item: (typeof baseTowers)[0];
    index: number;
  }) => (
    <TowerScreenContent
      user={item.user}
      steps={item.steps}
      integrity={item.integrity}
      scrollX={scrollX}
      index={index}
      districtTitle={group?.title}
    />
  );

  const renderStackItem = ({ item }: { item: GroupStep }) => (
    <GlossyCard
      title={item.title}
      weekLabel={`WEEK ${item.position}`}
      status={stepToGlossyStatus(item)}
      dots={stepToDots(item)}
      actionType={item.status === 'completed' ? 'check' : 'add'}
      onAction={() => onStepAction(item)}
      actionDisabled={isActionPending}
    />
  );

  const remaining = steps.filter((s) => s.status !== 'completed').length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.background} />

      {/* District selector + title */}
      <View style={styles.districtSection}>
        <DistrictSelector
          groups={groups}
          selectedGroupId={selectedGroupId}
          onSelectGroup={setSelectedGroupId}
        />
        {group?.title ? (
          <Text style={styles.districtTitle}>{group.title}</Text>
        ) : null}
      </View>

      <Animated.FlatList
        data={towerData}
        renderItem={renderCarouselItem}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled={false}
        decelerationRate="fast"
        snapToInterval={SCREEN_WIDTH}
        snapToAlignment="center"
        disableIntervalMomentum
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        initialScrollIndex={initialScrollIndex}
        getItemLayout={getItemLayout}
        style={styles.carousel}
      />

      {/* Today's Stack: draggable modal to add to progress journal; slide up/down to expand or hide */}
      <DraggableTodayStack
        title="Today's Stack"
        subtitle={`${remaining} Actions Remaining`}
        viewAllLabel="View All"
        onViewAll={() => {}}
        data={stepsSorted}
        keyExtractor={(item) => String((item as GroupStep).id)}
        renderItem={({ item }) => renderStackItem({ item: item as GroupStep })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F4F8',
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#F0F4F8',
  },
  districtSection: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 4,
    zIndex: 10,
  },
  districtTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1E293B',
    textTransform: 'uppercase',
    letterSpacing: -0.5,
    textAlign: 'center',
    marginTop: 8,
  },
  carousel: {
    flex: 1,
    zIndex: 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: ROSE,
    fontSize: 16,
  },
  bottomSheetBg: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -15 },
    shadowOpacity: 0.08,
    shadowRadius: 40,
    elevation: 20,
  },
  bottomSheetHandle: {
    backgroundColor: SLATE_100,
    width: 48,
    height: 6,
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: 16,
    marginBottom: 16,
  },
  bottomSheetScroll: {
    maxHeight: 280,
  },
  bottomSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  bottomSheetTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1E293B',
    textTransform: 'uppercase',
    letterSpacing: -0.5,
  },
  bottomSheetSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 2,
  },
  viewAllButton: {
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.2)',
  },
  viewAllText: {
    fontSize: 10,
    fontWeight: '900',
    color: PRIMARY,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  bottomSheetList: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
});
