import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

// DESIGN_SYSTEM
const PRIMARY = '#8B5CF6';
const SUCCESS = '#10B981';
const ROSE = '#FF4D6D';
const SLATE_800 = '#1E293B';
const SLATE_500 = '#64748B';
const SLATE_100 = '#F1F5F9';

export type GlossyCardStatus = 'new' | 'completed' | 'critical';

interface GlossyCardProps {
  title: string;
  subtitle?: string;
  weekLabel: string;
  status: GlossyCardStatus;
  dots: string[]; // 7 dot colors
  onAction?: () => void;
  actionType: 'add' | 'check';
  /** When true, action button is shown but not pressable (e.g. while mutation is pending) */
  actionDisabled?: boolean;
}

const BORDER_COLORS: Record<GlossyCardStatus, string> = {
  new: PRIMARY,
  completed: SUCCESS,
  critical: ROSE,
};

const BADGE_BG: Record<GlossyCardStatus, string> = {
  new: 'rgba(139, 92, 246, 0.1)',
  completed: 'rgba(16, 185, 129, 0.1)',
  critical: 'rgba(255, 77, 109, 0.1)',
};

export default function GlossyCard({
  title,
  subtitle,
  weekLabel,
  status,
  dots,
  onAction,
  actionType,
  actionDisabled = false,
}: GlossyCardProps) {
  const borderColor = BORDER_COLORS[status];
  const badgeBg = BADGE_BG[status];

  return (
    <View style={[styles.card, { borderLeftColor: borderColor }]}>
      <View style={styles.glossOverlay} pointerEvents="none">
        <LinearGradient
          colors={['rgba(255,255,255,0.4)', 'transparent']}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
      </View>
      <View style={styles.content}>
        <View style={styles.textBlock}>
          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: badgeBg }]}>
              <Text
                style={[
                  styles.badgeText,
                  { color: borderColor },
                ]}
              >
                {status === 'new' && 'New Block'}
                {status === 'completed' && 'Completed'}
                {status === 'critical' && 'Critical'}
              </Text>
            </View>
            <Text style={styles.weekText}>• {weekLabel}</Text>
          </View>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? (
            <Text style={styles.subtitle}>{subtitle}</Text>
          ) : null}
          <View style={styles.dotsRow}>
            {dots.map((color, i) => (
              <View
                key={i}
                style={[styles.dot, { backgroundColor: color }]}
              />
            ))}
          </View>
        </View>
        {(onAction != null || actionDisabled) && (
          <Pressable
            onPress={actionDisabled ? undefined : onAction}
            disabled={actionDisabled}
            style={[
              styles.actionButton,
              actionType === 'add' && styles.actionAdd,
              actionType === 'check' && styles.actionCheck,
              actionDisabled && styles.actionDisabled,
            ]}
          >
            <Text style={styles.actionIcon}>
              {actionType === 'add' ? '+' : '✓'}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  glossOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    overflow: 'hidden',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderLeftWidth: 8,
    padding: 20,
    marginBottom: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 4,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textBlock: {
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  weekText: {
    fontSize: 10,
    fontWeight: '700',
    color: SLATE_500,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: SLATE_800,
    lineHeight: 22,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: SLATE_500,
    marginTop: 4,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 16,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  actionButton: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
    borderBottomWidth: 6,
  },
  actionAdd: {
    backgroundColor: PRIMARY,
    borderBottomColor: '#6D28D9',
  },
  actionCheck: {
    backgroundColor: SUCCESS,
    borderBottomColor: '#059669',
  },
  actionDisabled: {
    opacity: 0.6,
  },
  actionIcon: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
