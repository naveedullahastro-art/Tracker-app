import React from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Category } from '../types';
import { theme } from '../theme';

type Props = {
  category: Category;
  selected?: boolean;
  onPress?: () => void;
  compact?: boolean;
};

export const CategoryPill: React.FC<Props> = ({ category, selected, onPress, compact }) => {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        compact && styles.pillCompact,
        {
          backgroundColor: selected ? category.color : 'rgba(255,255,255,0.6)',
          borderColor: selected ? category.color : 'rgba(255,255,255,0.85)',
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: selected ? 'rgba(255,255,255,0.28)' : category.color + '22' },
        ]}
      >
        <Ionicons
          name={category.icon as any}
          size={compact ? 12 : 14}
          color={selected ? '#fff' : category.color}
        />
      </View>
      <Text
        style={[
          styles.text,
          compact && styles.textCompact,
          { color: selected ? '#fff' : theme.colors.text },
        ]}
      >
        {category.name}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    gap: 8,
  },
  pillCompact: {
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  iconWrap: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
  },
  textCompact: {
    fontSize: 11,
  },
});
