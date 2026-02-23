import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { GroupStep } from '@/types/domain';

interface TowerBlockProps {
  step: GroupStep;
  index: number;
}

// Native Shadow Fallback (Works where CSS shadows fail)
const customShadow = StyleSheet.create({
  glow: {
    shadowColor: '#00F0FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 10,
  },
});

export default function TowerBlock({ step, index }: TowerBlockProps) {
  // 1. Animation State - Start slightly visible to ensure blocks render
  const fadeAnim = useRef(new Animated.Value(0.3)).current;
  const translateY = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        delay: index * 150, // Stagger the blocks
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        friction: 6,
        tension: 40,
        delay: index * 150,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, translateY, index]);

  // 2. Style Logic (Using standard colors to be safe)
  const getStyleClasses = () => {
    switch (step.status) {
      case 'completed':
        return {
          container: 'bg-cyan-900 border-2 border-cyan-400',
          text: 'text-white font-bold',
          glow: true,
        };
      case 'missed':
        return {
          container: 'bg-red-900/50 border-2 border-red-500',
          text: 'text-red-200',
          glow: false,
          transform: [{ rotate: '-2deg' }],
        };
      case 'pending':
      default:
        return {
          container: 'bg-slate-800/50 border border-dashed border-slate-600',
          text: 'text-slate-500',
          glow: false,
        };
    }
  };

  const styles = getStyleClasses();

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY }, ...(styles.transform || [])],
        marginBottom: 12,
      }}
    >
      {/* Inner View handles the styling safely */}
      <View
        className={`h-24 rounded-xl justify-center px-4 ${styles.container}`}
        style={styles.glow ? customShadow.glow : undefined}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className={`text-lg ${styles.text}`}>
              {step.title}
            </Text>
            <Text className="text-slate-400 text-sm mt-1">
              Level {step.position}
            </Text>
          </View>
          {/* Status Indicator Dot */}
          <View
            className={`h-3 w-3 rounded-full ${styles.glow ? 'bg-cyan-400' : 'bg-slate-600'
              }`}
          />
        </View>
      </View>
    </Animated.View>
  );
}
