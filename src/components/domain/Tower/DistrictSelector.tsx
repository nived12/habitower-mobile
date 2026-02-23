import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Layers, Building2, UtensilsCrossed } from 'lucide-react-native';
import type { GroupItem } from '@/services/api/tower';

// DESIGN_SYSTEM: primary #8B5CF6, primary-dark #6D28D9
const PRIMARY = '#8B5CF6';
const PRIMARY_ACTIVE = 'rgba(139, 92, 246, 0.3)';
const SLATE_400 = '#94A3B8';
const SLATE_100 = '#F1F5F9';

// Stitch Main Tower View: apartment, layers, corporate_fare
const DISTRICT_ICONS = [
  { key: 'apartment', Icon: Building2 },
  { key: 'layers', Icon: Layers },
  { key: 'corporate_fare', Icon: UtensilsCrossed },
] as const;

interface DistrictSelectorProps {
  groups: GroupItem[];
  selectedGroupId: number | null;
  onSelectGroup: (groupId: number) => void;
}

export default function DistrictSelector({
  groups,
  selectedGroupId,
  onSelectGroup,
}: DistrictSelectorProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {groups.map((group, index) => {
        const isSelected = group.id === selectedGroupId;
        const Icon =
          DISTRICT_ICONS[index % DISTRICT_ICONS.length].Icon ?? Layers;
        return (
          <Pressable
            key={group.id}
            onPress={() => onSelectGroup(group.id)}
            style={[
              styles.iconWrapper,
              isSelected && styles.iconWrapperActive,
            ]}
          >
            <View
              style={[
                styles.iconCircle,
                isSelected && styles.iconCircleActive,
              ]}
            >
              <Icon
                size={isSelected ? 24 : 20}
                color={isSelected ? PRIMARY : SLATE_400}
                strokeWidth={2}
              />
            </View>
            <Text
              style={[styles.label, isSelected && styles.labelActive]}
              numberOfLines={1}
            >
              {group.title ?? `Group ${group.id}`}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 8,
  },
  iconWrapper: {
    alignItems: 'center',
    gap: 8,
    minWidth: 64,
    opacity: 0.7,
  },
  iconWrapperActive: {
    opacity: 1,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: SLATE_100,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  iconCircleActive: {
    borderColor: 'rgba(139, 92, 246, 0.3)',
    shadowColor: PRIMARY,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    transform: [{ scale: 1.1 }],
  },
  label: {
    fontSize: 8,
    fontWeight: '700',
    color: SLATE_400,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  labelActive: {
    color: PRIMARY,
  },
});
