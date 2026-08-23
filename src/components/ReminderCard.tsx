import React from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from './GlassCard';
import { Reminder, Category } from '../types';
import { theme } from '../theme';
import * as Haptics from 'expo-haptics';

type Props = {
  reminder: Reminder;
  category?: Category;
  onPress: () => void;
  onToggleComplete: () => void;
  index?: number;
};

const formatTime = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
};

const formatDay = (iso: string) => {
  const d = new Date(iso);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(d);
  target.setHours(0, 0, 0, 0);
  const diff = (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  if (diff > 0 && diff < 7) return d.toLocaleDateString([], { weekday: 'long' });
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

const getCountdown = (iso: string) => {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  if (diffMs < 0) {
    const abs = Math.abs(diffMs);
    const hours = Math.floor(abs / (1000 * 60 * 60));
    if (hours < 1) {
      const mins = Math.floor(abs / (1000 * 60));
      return `${mins}m ago`;
    }
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }
  const totalMins = Math.floor(diffMs / (1000 * 60));
  if (totalMins < 60) return `in ${totalMins}m`;
  const hours = Math.floor(totalMins / 60);
  if (hours < 24) return `in ${hours}h`;
  const days = Math.floor(hours / 24);
  return `in ${days}d`;
};

const priorityMeta = {
  high: { color: '#EF4444', label: 'High', icon: 'flame' as const },
  medium: { color: '#F59E0B', label: 'Med', icon: 'ellipse' as const },
  low: { color: '#10B981', label: 'Low', icon: 'leaf-outline' as const },
};

export const ReminderCard: React.FC<Props> = ({
  reminder,
  category,
  onPress,
  onToggleComplete,
}) => {
  const p = priorityMeta[reminder.priority];
  const isOverdue =
    !reminder.completed && new Date(reminder.datetime).getTime() < Date.now();

  return (
    <GlassCard onPress={onPress} style={styles.card} variant="default">
      {/* Left priority rail */}
      <View
        style={[
          styles.priorityRail,
          { backgroundColor: isOverdue ? theme.colors.danger : p.color },
        ]}
      />
      <View style={styles.row}>
        {/* Complete circle */}
        <Pressable
          onPress={(e) => {
            e.stopPropagation?.();
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onToggleComplete();
          }}
          hitSlop={12}
          style={[
            styles.checkCircle,
            {
              borderColor: isOverdue ? theme.colors.danger : p.color,
              backgroundColor: reminder.completed
                ? (isOverdue ? theme.colors.danger : p.color)
                : 'rgba(255,255,255,0.6)',
            },
          ]}
        >
          {reminder.completed && (
            <Ionicons name="checkmark" size={16} color="#fff" />
          )}
        </Pressable>

        {/* Content */}
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text
              style={[
                styles.title,
                reminder.completed && styles.titleDone,
              ]}
              numberOfLines={1}
            >
              {reminder.title}
            </Text>
            {reminder.repeat && reminder.repeat !== 'none' && (
              <Ionicons
                name="repeat"
                size={13}
                color={theme.colors.textLight}
                style={{ marginLeft: 6 }}
              />
            )}
          </View>
          {reminder.notes ? (
            <Text style={styles.notes} numberOfLines={1}>
              {reminder.notes}
            </Text>
          ) : null}
          <View style={styles.metaRow}>
            {category && (
              <View style={[styles.metaPill, { backgroundColor: category.color + '22' }]}>
                <Ionicons
                  name={category.icon as any}
                  size={11}
                  color={category.color}
                />
                <Text style={[styles.metaText, { color: category.color }]}>
                  {category.name}
                </Text>
              </View>
            )}
            <View style={styles.metaPill}>
              <Ionicons
                name="time-outline"
                size={11}
                color={theme.colors.textMuted}
              />
              <Text style={styles.metaText}>
                {formatDay(reminder.datetime)} · {formatTime(reminder.datetime)}
              </Text>
            </View>
            <Text
              style={[
                styles.countdown,
                {
                  color: isOverdue
                    ? theme.colors.danger
                    : reminder.completed
                    ? theme.colors.success
                    : theme.colors.primary,
                },
              ]}
            >
              {reminder.completed ? 'Done' : getCountdown(reminder.datetime)}
            </Text>
          </View>
        </View>
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
    paddingVertical: 14,
    paddingRight: 14,
    paddingLeft: 0,
  },
  priorityRail: {
    position: 'absolute',
    left: 0,
    top: 12,
    bottom: 12,
    width: 4,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingLeft: 18,
    gap: 12,
  },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  body: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
    flexShrink: 1,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: theme.colors.textLight,
  },
  notes: {
    fontSize: 13,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 6,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.55)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: theme.colors.textMuted,
    fontWeight: '600',
  },
  countdown: {
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 'auto',
  },
});
