import { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, Animated, Pressable } from 'react-native';
import { PinchGestureHandler, State } from 'react-native-gesture-handler';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import ClayBlock, { TeeterDirection } from '@/components/domain/Tower/ClayBlock';
import { User, GroupStep } from '@/types/domain';

const MIN_ZOOM = 0.5; // zoom out: fit tower in view
const MAX_ZOOM = 2;

interface TowerScreenContentProps {
  user: User;
  steps: GroupStep[];
  integrity: number;
  scrollX: Animated.Value;
  index: number;
  districtTitle?: string;
}

const SCREEN_WIDTH = Dimensions.get('window').width;

// Helper function to generate dots based on step status and position
function generateDots(step: GroupStep, isActive: boolean): string[] {
  const dots: string[] = [];
  const successGreen = '#10B981';
  const roseRed = '#FF4D6D';
  const white = '#FFFFFF';
  const slateLight = '#F1F5F9';
  const slateDark = '#6D28D9';

  // Generate 7 dots representing the week
  for (let i = 0; i < 7; i++) {
    if (step.status === 'completed') {
      // Completed steps: mostly green, some might be red if missed days
      if (i < 5) {
        dots.push(successGreen);
      } else {
        dots.push(slateLight);
      }
    } else if (step.status === 'missed') {
      // Missed steps: mix of rose and green
      if (i < 2) {
        dots.push('#FECDD3'); // rose-200
      } else if (i === 2) {
        dots.push(successGreen);
      } else if (i < 5) {
        dots.push('#FECDD3');
      } else {
        dots.push('#991B1B'); // rose-900
      }
    } else if (step.status === 'pending') {
      if (isActive) {
        // Active pending step: mix of green, red, white (current day), and future
        if (i < 3) {
          dots.push(successGreen);
        } else if (i === 3) {
          dots.push(roseRed);
        } else if (i === 4) {
          dots.push(white); // Current day - pulsing
        } else {
          dots.push(slateDark); // Future days
        }
      } else {
        // Future pending steps: all slate
        dots.push(slateLight);
      }
    } else {
      dots.push(slateLight);
    }
  }

  return dots;
}

// Helper to get user initials (handles null/undefined from API)
function getUserInitials(username: string | null | undefined): string {
  if (username == null || username === '') return '?';
  return username
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?';
}

export default function TowerScreenContent({
  user,
  steps,
  integrity,
  scrollX,
  index,
  districtTitle,
}: TowerScreenContentProps) {
  const topplingRisk = Math.round(100 - integrity);
  const riskColor = topplingRisk > 50 ? '#FF4D6D' : '#1E293B';
  const userInitials = getUserInitials(user.username);

  // Find the active step (first pending step that's not at the top)
  const activeStepPosition = steps.find(
    (s) => s.status === 'pending' && s.position < 7
  )?.position;

  // Sort steps by position descending (top = highest week, bottom = week 1)
  const visibleSteps = [...steps].sort((a, b) => b.position - a.position);

  // Pinch-to-zoom using RN Animated (avoids Reanimated/Worklets native mismatch)
  const zoomScale = useRef(new Animated.Value(1)).current;
  const savedScaleRef = useRef(1);
  const lastZoomRef = useRef(1);
  useEffect(() => {
    const sub = zoomScale.addListener(({ value }) => {
      lastZoomRef.current = value;
    });
    return () => zoomScale.removeListener(sub);
  }, [zoomScale]);

  const onPinchEvent = (event: { nativeEvent: { scale: number } }) => {
    const next = savedScaleRef.current * event.nativeEvent.scale;
    const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next));
    zoomScale.setValue(clamped);
  };

  const onPinchHandlerStateChange = (event: { nativeEvent: { state: number } }) => {
    if (event.nativeEvent.state === State.END || event.nativeEvent.state === State.CANCELLED) {
      savedScaleRef.current = lastZoomRef.current;
    }
  };

  // Calculate input range for this item
  const inputRange = [
    (index - 1) * SCREEN_WIDTH,
    index * SCREEN_WIDTH,
    (index + 1) * SCREEN_WIDTH,
  ];

  // Animated values for morphing effect
  const opacity = scrollX.interpolate({
    inputRange,
    outputRange: [0.4, 1.0, 0.4], // Side: 0.4, Center: 1.0
    extrapolate: 'clamp',
  });

  const carouselScale = scrollX.interpolate({
    inputRange,
    outputRange: [0.85, 1.0, 0.85], // Side: 0.85, Center: 1.0
    extrapolate: 'clamp',
  });

  const translateY = scrollX.interpolate({
    inputRange,
    outputRange: [20, 0, 20], // Side: +20px back, Center: 0
    extrapolate: 'clamp',
  });

  // Blur overlay opacity (ghost effect)
  const blurOverlayOpacity = scrollX.interpolate({
    inputRange,
    outputRange: [0.3, 0, 0.3], // Side: overlay visible, Center: no overlay
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity,
          transform: [{ scale: carouselScale }, { translateY }],
        },
      ]}
    >
      {/* Blur-like overlay for ghost effect */}
      <Animated.View
        style={[
          styles.blurOverlay,
          { opacity: blurOverlayOpacity },
        ]}
        pointerEvents="none"
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{userInitials}</Text>
          </View>
          <View>
            <Text style={styles.userName}>{user.username}</Text>
            <Text style={styles.userTitle}>{districtTitle ?? 'Master Architect'}</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.riskIndicator}>
            <View style={[styles.riskDot, { backgroundColor: riskColor }]} />
            <Text style={[styles.riskLabel, { color: riskColor }]}>
              Toppling Risk
            </Text>
          </View>
          <Text style={[styles.riskValue, { color: riskColor }]}>
            {topplingRisk}%
          </Text>
        </View>
      </View>

      {/* Viewing history: WEEK • DAY (Stitch Main Tower View) */}
      <View style={styles.viewingHistoryRow}>
        <Pressable style={styles.viewingHistoryChevron} hitSlop={8}>
          <ChevronLeft size={20} color="#64748B" strokeWidth={2.5} />
        </Pressable>
        <Text style={styles.viewingHistoryLabel}>Viewing History</Text>
        <Text style={styles.viewingHistoryValue}>
          WEEK {visibleSteps[0]?.position ?? 6} • DAY 5
        </Text>
        <Pressable style={styles.viewingHistoryChevron} hitSlop={8}>
          <ChevronRight size={20} color="#64748B" strokeWidth={2.5} />
        </Pressable>
      </View>

      {/* Main Content: pinch-to-zoom (min = fit tower, max = 2x) */}
      <PinchGestureHandler
        onGestureEvent={onPinchEvent}
        onHandlerStateChange={onPinchHandlerStateChange}
      >
        <Animated.View
          style={[styles.mainContent, { transform: [{ scale: zoomScale }] }]}
        >
          <ScrollView
            style={styles.scrollViewFill}
            contentContainerStyle={styles.mainContentContainer}
            showsVerticalScrollIndicator={false}
          >
            {/* Ghost Tower Background */}
        <View style={styles.ghostTowerContainer}>
          <View style={styles.ghostTower}>
            <View style={styles.ghostAvatar}>
              <Text style={styles.ghostAvatarText}>AM</Text>
            </View>
            <View style={[styles.ghostBlock, { backgroundColor: '#A78BFA' }]} />
            <View style={[styles.ghostBlock, { backgroundColor: '#60A5FA' }]} />
            <View style={[styles.ghostBlock, { backgroundColor: '#34D399' }]} />
            <View style={[styles.ghostBlock, { backgroundColor: '#FBBF24' }]} />
            <View style={[styles.ghostBlock, { backgroundColor: '#FB7185' }]} />
          </View>
          <View style={[styles.ghostTower, { marginTop: 24 }]}>
            <View style={styles.ghostAvatar}>
              <Text style={styles.ghostAvatarText}>RK</Text>
            </View>
            <View style={[styles.ghostBlock, { backgroundColor: '#FB7185' }]} />
            <View style={[styles.ghostBlock, { backgroundColor: '#A78BFA' }]} />
            <View style={[styles.ghostBlock, { backgroundColor: '#60A5FA' }]} />
            <View style={[styles.ghostBlock, { backgroundColor: '#34D399' }]} />
            <View style={[styles.ghostBlock, { backgroundColor: '#FBBF24' }]} />
            <View style={[styles.ghostBlock, { backgroundColor: '#94A3B8' }]} />
            <View style={[styles.ghostBlock, { backgroundColor: '#818CF8' }]} />
          </View>
        </View>

        {/* Tower Stack */}
        <View style={styles.towerStack}>
          {visibleSteps.map((step) => {
            const isActive = step.position === activeStepPosition;
            const isTopPending = step.status === 'pending' && step.position === 7;

            // Determine variant and bi-directional teetering (alternate left/right for missed)
            let variant: 'primary' | 'white' | 'danger' | 'ghost' = 'white';
            let teeterDirection: TeeterDirection = 'none';

            if (isTopPending) {
              variant = 'ghost';
            } else if (isActive && step.status === 'pending') {
              variant = 'primary';
            } else if (step.status === 'missed') {
              variant = 'danger';
              teeterDirection = step.position % 2 === 0 ? 'right' : 'left';
            } else if (step.status === 'completed') {
              variant = 'white';
            } else if (step.status === 'pending') {
              variant = 'ghost';
            }

            const dots = generateDots(step, isActive);

            return (
              <ClayBlock
                key={step.id}
                title={step.title}
                variant={variant}
                dots={dots}
                teeterDirection={teeterDirection}
                opacity={variant === 'ghost' ? 0.2 : 1}
              />
            );
          })}
        </View>
          </ScrollView>
        </Animated.View>
      </PinchGestureHandler>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: SCREEN_WIDTH,
  },
  blurOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F0F4F8', // Match background color for ghost effect
    zIndex: 5,
    pointerEvents: 'none',
  },
  header: {
    paddingTop: 24,
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    zIndex: 10,
  },
  viewingHistoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 24,
    zIndex: 10,
  },
  viewingHistoryChevron: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewingHistoryLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  viewingHistoryValue: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1E293B',
    letterSpacing: 0.5,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 20,
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E293B',
    letterSpacing: -0.5,
  },
  userTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 2,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  riskIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  riskDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  riskLabel: {
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  riskValue: {
    fontSize: 36,
    fontWeight: '900',
    lineHeight: 40,
  },
  mainContent: {
    flex: 1,
  },
  scrollViewFill: {
    flex: 1,
  },
  mainContentContainer: {
    paddingHorizontal: 32,
    paddingTop: 8,
    paddingBottom: 120,
    alignItems: 'center',
    position: 'relative',
  },
  ghostTowerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 36,
    paddingTop: 24,
    opacity: 0.22, // Stitch: subtle ghost towers
  },
  ghostTower: {
    alignItems: 'center',
    gap: 2,
  },
  ghostAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  ghostAvatarText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#64748B',
  },
  ghostBlock: {
    width: 32,
    height: 12,
    borderRadius: 4,
  },
  towerStack: {
    width: '100%',
    maxWidth: 260, // Stitch Main Tower View: block width
    alignItems: 'center',
    marginTop: 4,
    zIndex: 50,
  },
});
