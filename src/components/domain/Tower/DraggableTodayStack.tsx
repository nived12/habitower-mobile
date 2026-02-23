import React, { useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  PanResponder,
  FlatList,
  Pressable,
} from 'react-native';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const EXPANDED_FRACTION = 0.78;
const EXPANDED_HEIGHT = SCREEN_HEIGHT * EXPANDED_FRACTION;
// Minimized: just handle + header strip, sitting above the bottom tab bar (still slidable)
const TAB_BAR_HEIGHT = 56;
const MINIMIZED_HEIGHT = TAB_BAR_HEIGHT + 44; // ~100px: handle row + one line of header
const DRAG_RANGE = EXPANDED_HEIGHT - MINIMIZED_HEIGHT;

const PRIMARY = '#8B5CF6';
const SLATE_100 = '#F1F5F9';

interface DraggableTodayStackProps {
  title: string;
  subtitle: string;
  viewAllLabel?: string;
  onViewAll?: () => void;
  renderItem: (info: { item: unknown; index: number }) => React.ReactElement | null;
  data: unknown[];
  keyExtractor: (item: unknown) => string;
}

export default function DraggableTodayStack({
  title,
  subtitle,
  viewAllLabel = 'View All',
  onViewAll,
  renderItem,
  data,
  keyExtractor,
}: DraggableTodayStackProps) {
  // Starts minimized (down at bottom nav); can slide up to expanded
  const translateY = useRef(new Animated.Value(DRAG_RANGE)).current;
  const lastOffset = useRef(DRAG_RANGE);
  const snapPoint = useRef<'expanded' | 'minimized'>('minimized');

  const snapTo = useCallback(
    (to: 'expanded' | 'minimized') => {
      snapPoint.current = to;
      const toValue = to === 'expanded' ? 0 : DRAG_RANGE;
      Animated.spring(translateY, {
        toValue,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
      lastOffset.current = toValue;
    },
    [translateY]
  );

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dy) > 5;
      },
      onPanResponderGrant: () => {
        translateY.stopAnimation((value) => {
          lastOffset.current = value;
        });
      },
      onPanResponderMove: (_, gestureState) => {
        const next = lastOffset.current + gestureState.dy;
        const clamped = Math.max(0, Math.min(DRAG_RANGE, next));
        translateY.setValue(clamped);
      },
      onPanResponderRelease: (_, gestureState) => {
        const current = lastOffset.current + gestureState.dy;
        const velocity = gestureState.vy;
        const threshold = DRAG_RANGE * 0.4;
        let to: 'expanded' | 'minimized' = snapPoint.current;
        if (velocity > 0.5) {
          to = 'minimized';
        } else if (velocity < -0.5) {
          to = 'expanded';
        } else if (current > threshold) {
          to = 'minimized';
        } else {
          to = 'expanded';
        }
        snapTo(to);
      },
    })
  ).current;

  return (
    <Animated.View
      style={[
        styles.sheet,
        {
          height: EXPANDED_HEIGHT,
          transform: [{ translateY }],
        },
      ]}
    >
      <View style={styles.handleRow} {...panResponder.panHandlers}>
        <View style={styles.handle} />
      </View>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        {(onViewAll || viewAllLabel) && (
          <Pressable
            style={styles.viewAllButton}
            onPress={() => {
              snapTo('expanded');
              onViewAll?.();
            }}
          >
            <Text style={styles.viewAllText}>{viewAllLabel}</Text>
          </Pressable>
        )}
      </View>
      <FlatList
        data={data}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        scrollEnabled
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -15 },
    shadowOpacity: 0.08,
    shadowRadius: 40,
    elevation: 20,
    zIndex: 100,
  },
  handleRow: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  handle: {
    width: 48,
    height: 6,
    borderRadius: 3,
    backgroundColor: SLATE_100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1E293B',
    textTransform: 'uppercase',
    letterSpacing: -0.5,
  },
  subtitle: {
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
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 48,
  },
});
