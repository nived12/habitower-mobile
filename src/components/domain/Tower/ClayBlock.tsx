import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export type TeeterDirection = 'left' | 'right' | 'none';

interface ClayBlockProps {
  title: string;
  subtitle?: string;
  variant: 'primary' | 'white' | 'danger' | 'ghost';
  dots: string[]; // Array of colors for the 7 dots
  teeterDirection?: TeeterDirection;
  opacity?: number; // For ghost blocks
}

export default function ClayBlock({
  title,
  subtitle,
  variant,
  dots,
  teeterDirection = 'none',
  opacity = 1,
}: ClayBlockProps) {
  const teeterStyle =
    teeterDirection === 'left'
      ? styles.teeteringLeft
      : teeterDirection === 'right'
        ? styles.teeteringRight
        : undefined;

  const getBlockContent = () => {
    if (variant === 'primary') {
      return (
        <LinearGradient
          colors={['#A78BFA', '#8B5CF6']} // violet-400 to primary (DESIGN_SYSTEM)
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={[styles.block, styles.primaryBlock, teeterStyle]}
        >
          <View style={styles.content}>
            <View style={styles.topRow}>
              <Text style={styles.primaryTitle}>{title}</Text>
              <View style={styles.statusDot}>
                <View style={styles.dotInner} />
              </View>
            </View>
            <View style={styles.dotsRow}>
              {dots.map((color, index) => (
                <View
                  key={index}
                  style={[styles.weekDot, { backgroundColor: color }]}
                />
              ))}
            </View>
          </View>
        </LinearGradient>
      );
    }

    if (variant === 'danger') {
      return (
        <View
          style={[
            styles.block,
            styles.dangerBlock,
            teeterStyle,
          ]}
        >
          <View style={styles.content}>
            <View style={styles.topRow}>
              <Text style={styles.dangerTitle}>{title}</Text>
              <Text style={styles.boltIcon}>⚡</Text>
            </View>
            <View style={styles.dotsRow}>
              {dots.map((color, index) => (
                <View
                  key={index}
                  style={[styles.weekDot, { backgroundColor: color }]}
                />
              ))}
            </View>
          </View>
        </View>
      );
    }

    if (variant === 'ghost') {
      // Ghost variant - very low opacity
      return (
        <View style={[styles.block, styles.whiteBlock, { opacity: opacity || 0.2 }]}>
          <View style={styles.content}>
            <View style={styles.topRow}>
              <Text style={styles.whiteTitle}>{title}</Text>
            </View>
            <View style={styles.dotsRow}>
              {dots.map((color, index) => (
                <View
                  key={index}
                  style={[styles.weekDot, { backgroundColor: color }]}
                />
              ))}
            </View>
          </View>
        </View>
      );
    }

    // White variant
    return (
      <View style={[styles.block, styles.whiteBlock]}>
        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={styles.whiteTitle}>{title}</Text>
          </View>
          <View style={styles.dotsRow}>
            {dots.map((color, index) => (
              <View
                key={index}
                style={[styles.weekDot, { backgroundColor: color }]}
              />
            ))}
          </View>
        </View>
      </View>
    );
  };

  return getBlockContent();
}

const styles = StyleSheet.create({
  block: {
    height: 56, // DESIGN_SYSTEM: clay block, rounded-xl
    borderRadius: 12,
    padding: 12,
    marginBottom: 4, // Stitch: slight gap between blocks
    borderBottomWidth: 8, // border-b-[8px] for 3D clay depth
  },
  primaryBlock: {
    borderBottomColor: '#6D28D9', // primary-dark
  },
  whiteBlock: {
    backgroundColor: '#FFFFFF',
    borderBottomColor: '#E2E8F0', // clay-shadow
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC', // slate-50
  },
  dangerBlock: {
    backgroundColor: '#FF4D6D', // rose
    borderBottomColor: '#E11D48', // rose-dark
  },
  teeteringLeft: {
    transform: [{ rotate: '-4deg' }, { translateX: -12 }],
    zIndex: 60,
  },
  teeteringRight: {
    transform: [{ rotate: '4deg' }, { translateX: 12 }],
    zIndex: 61,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  primaryTitle: {
    fontSize: 8,
    fontWeight: '800',
    color: '#EDE9FE', // violet-100
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  whiteTitle: {
    fontSize: 8,
    fontWeight: '700',
    color: '#94A3B8', // slate-400
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  dangerTitle: {
    fontSize: 8,
    fontWeight: '900',
    color: '#FECDD3', // rose-100
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#C4B5FD', // violet-200
  },
  dotInner: {
    flex: 1,
  },
  boltIcon: {
    fontSize: 12,
    color: '#FECDD3', // rose-100
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  weekDot: {
    width: 12, // w-3
    height: 12, // h-3
    borderRadius: 6,
  },
});
