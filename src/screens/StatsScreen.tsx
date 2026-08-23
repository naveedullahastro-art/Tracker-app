import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Background } from '../components/Background';
import { Header } from '../components/Header';
import { GlassCard } from '../components/GlassCard';
import { theme } from '../theme';
import { loadReminders } from '../storage';
import { DEFAULT_CATEGORIES, Reminder } from '../types';
import { RootStackParamList } from '../navigation';

const CircularProgress: React.FC<{
  size: number;
  strokeWidth: number;
  progress: number; // 0 to 1
  color: string;
  trackColor?: string;
  value?: string;
  label?: string;
}> = ({ size, strokeWidth, progress, color, trackColor, value, label }) => {
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, Math.max(0, progress));
  const offset = c * (1 - pct);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg
        width={size}
        height={size}
        style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}
      >
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={trackColor || 'rgba(255,255,255,0.7)'}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </Svg>
      <View style={{ alignItems: 'center' }}>
        {value && <Text style={styles.progressValue}>{value}</Text>}
        {label && <Text style={styles.progressLabel}>{label}</Text>}
      </View>
    </View>
  );
};

export const StatsScreen: React.FC = () => {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [reminders, setReminders] = useState<Reminder[]>([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const list = await loadReminders();
        setReminders(list);
      })();
    }, [])
  );

  const total = reminders.length;
  const completed = reminders.filter((r) => r.completed).length;
  const pending = total - completed;
  const completionRate = total === 0 ? 0 : completed / total;
  const overdue = reminders.filter(
    (r) => !r.completed && new Date(r.datetime).getTime() < Date.now()
  ).length;
  const upcoming = reminders.filter(
    (r) => !r.completed && new Date(r.datetime).getTime() >= Date.now()
  ).length;
  const today = reminders.filter((r) => {
    const d = new Date(r.datetime);
    const n = new Date();
    return (
      d.getFullYear() === n.getFullYear() &&
      d.getMonth() === n.getMonth() &&
      d.getDate() === n.getDate()
    );
  }).length;

  // Category breakdown
  const byCategory = DEFAULT_CATEGORIES.map((c) => {
    const items = reminders.filter((r) => r.categoryId === c.id);
    const done = items.filter((r) => r.completed).length;
    return { ...c, total: items.length, done };
  }).filter((c) => c.total > 0);
  const maxCategoryCount = Math.max(1, ...byCategory.map((c) => c.total));

  return (
    <Background>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <Header
          title="Statistics"
          subtitle="Your reminder journey"
          leftIcon="chevron-back"
          onLeftPress={() => nav.goBack()}
        />
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Completion rate hero */}
          <GlassCard style={styles.hero} intensity={50} variant="strong">
            <Text style={styles.heroLabel}>Completion Rate</Text>
            <View style={styles.heroProgressRow}>
              <CircularProgress
                size={140}
                strokeWidth={14}
                progress={completionRate}
                color={theme.colors.primary}
                value={`${Math.round(completionRate * 100)}%`}
                label="completed"
              />
              <View style={styles.heroStats}>
                <View style={styles.heroStatItem}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: theme.colors.success },
                    ]}
                  />
                  <View>
                    <Text style={styles.heroStatValue}>{completed}</Text>
                    <Text style={styles.heroStatLabel}>Done</Text>
                  </View>
                </View>
                <View style={styles.heroStatItem}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: theme.colors.primary },
                    ]}
                  />
                  <View>
                    <Text style={styles.heroStatValue}>{pending}</Text>
                    <Text style={styles.heroStatLabel}>Pending</Text>
                  </View>
                </View>
                {overdue > 0 && (
                  <View style={styles.heroStatItem}>
                    <View
                      style={[
                        styles.dot,
                        { backgroundColor: theme.colors.danger },
                      ]}
                    />
                    <View>
                      <Text
                        style={[
                          styles.heroStatValue,
                          { color: theme.colors.danger },
                        ]}
                      >
                        {overdue}
                      </Text>
                      <Text style={styles.heroStatLabel}>Overdue</Text>
                    </View>
                  </View>
                )}
              </View>
            </View>
          </GlassCard>

          {/* Quick stats grid */}
          <View style={styles.statsGrid}>
            <GlassCard style={styles.statCard} intensity={30}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: 'rgba(37,99,235,0.15)' },
                ]}
              >
                <Ionicons
                  name="time"
                  size={20}
                  color={theme.colors.primary}
                />
              </View>
              <Text style={styles.statValue}>{upcoming}</Text>
              <Text style={styles.statLabel}>Upcoming</Text>
            </GlassCard>
            <GlassCard style={styles.statCard} intensity={30}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: 'rgba(56,189,248,0.15)' },
                ]}
              >
                <Ionicons
                  name="today"
                  size={20}
                  color={theme.colors.sky}
                />
              </View>
              <Text style={styles.statValue}>{today}</Text>
              <Text style={styles.statLabel}>Today</Text>
            </GlassCard>
            <GlassCard style={styles.statCard} intensity={30}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: 'rgba(16,185,129,0.15)' },
                ]}
              >
                <Ionicons
                  name="checkmark-done"
                  size={20}
                  color={theme.colors.success}
                />
              </View>
              <Text style={styles.statValue}>{completed}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </GlassCard>
            <GlassCard style={styles.statCard} intensity={30}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: 'rgba(239,68,68,0.15)' },
                ]}
              >
                <Ionicons
                  name="alert-circle"
                  size={20}
                  color={theme.colors.danger}
                />
              </View>
              <Text style={styles.statValue}>{overdue}</Text>
              <Text style={styles.statLabel}>Overdue</Text>
            </GlassCard>
          </View>

          {/* Category breakdown */}
          <GlassCard style={styles.card} intensity={30}>
            <View style={styles.cardHeader}>
              <Ionicons
                name="pie-chart-outline"
                size={18}
                color={theme.colors.primary}
              />
              <Text style={styles.cardTitle}>By Category</Text>
            </View>
            {byCategory.length === 0 ? (
              <Text style={styles.emptyText}>
                Add reminders to see your breakdown.
              </Text>
            ) : (
              byCategory.map((c) => {
                const pct = c.total / maxCategoryCount;
                return (
                  <View key={c.id} style={styles.catRow}>
                    <View style={styles.catHeader}>
                      <View style={styles.catLabelRow}>
                        <View
                          style={[
                            styles.catDot,
                            { backgroundColor: c.color },
                          ]}
                        />
                        <Ionicons
                          name={c.icon as any}
                          size={14}
                          color={theme.colors.textMuted}
                        />
                        <Text style={styles.catName}>{c.name}</Text>
                      </View>
                      <Text style={styles.catCount}>
                        {c.done}/{c.total}
                      </Text>
                    </View>
                    <View style={styles.barBg}>
                      <View
                        style={[
                          styles.barFg,
                          {
                            width: `${pct * 100}%`,
                            backgroundColor: c.color,
                          },
                        ]}
                      />
                    </View>
                  </View>
                );
              })
            )}
          </GlassCard>

          {/* Priority breakdown */}
          <GlassCard style={styles.card} intensity={30}>
            <View style={styles.cardHeader}>
              <Ionicons
                name="flag-outline"
                size={18}
                color={theme.colors.primary}
              />
              <Text style={styles.cardTitle}>By Priority</Text>
            </View>
            {(['high', 'medium', 'low'] as const).map((p) => {
              const items = reminders.filter((r) => r.priority === p);
              const done = items.filter((r) => r.completed).length;
              const color =
                p === 'high'
                  ? theme.colors.danger
                  : p === 'medium'
                  ? theme.colors.warning
                  : theme.colors.success;
              const label = p === 'high' ? 'High' : p === 'medium' ? 'Medium' : 'Low';
              return (
                <View key={p} style={styles.priorityRow}>
                  <View
                    style={[styles.priorityDot, { backgroundColor: color }]}
                  />
                  <Text style={styles.priorityLabel}>{label}</Text>
                  <Text style={styles.priorityCount}>
                    {done}/{items.length}
                  </Text>
                  <View style={styles.priorityBar}>
                    <View
                      style={[
                        styles.priorityBarFg,
                        {
                          width:
                            items.length === 0
                              ? '0%'
                              : `${(done / items.length) * 100}%`,
                          backgroundColor: color,
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </GlassCard>

          {/* Motivational card */}
          <GlassCard
            style={styles.motivCard}
            intensity={40}
            variant="strong"
          >
            <View style={styles.motivIcon}>
              <Ionicons name="sparkles" size={20} color="#fff" />
            </View>
            <Text style={styles.motivTitle}>
              {total === 0
                ? 'Let\u2019s get started'
                : completionRate >= 0.8
                ? 'You\u2019re on fire!'
                : completionRate >= 0.5
                ? 'Great progress!'
                : 'Keep going!'}
            </Text>
            <Text style={styles.motivText}>
              {total === 0
                ? 'Add your first reminder and take control of your day.'
                : completionRate >= 0.8
                ? `Outstanding! ${completed} reminders completed. You\u2019re a productivity superstar.`
                : completionRate >= 0.5
                ? `You\u2019ve completed ${completed} of ${total} reminders. The finish line is in sight!`
                : `${pending} reminders waiting for you. Take it one step at a time.`}
            </Text>
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </Background>
  );
};

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
  },
  hero: {
    padding: 22,
    marginBottom: 14,
  },
  heroLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: theme.colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    marginBottom: 16,
    textAlign: 'center',
  },
  heroProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  progressValue: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.text,
  },
  progressLabel: {
    fontSize: 11,
    color: theme.colors.textMuted,
    fontWeight: '600',
    marginTop: 2,
  },
  heroStats: {
    flex: 1,
    gap: 10,
  },
  heroStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  heroStatValue: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.text,
    lineHeight: 20,
  },
  heroStatLabel: {
    fontSize: 11,
    color: theme.colors.textMuted,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  statCard: {
    flexBasis: '48%',
    flexGrow: 1,
    padding: 14,
    alignItems: 'flex-start',
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.text,
    lineHeight: 28,
  },
  statLabel: {
    fontSize: 11,
    color: theme.colors.textMuted,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 2,
  },
  card: {
    padding: 16,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.text,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  emptyText: {
    fontSize: 13,
    color: theme.colors.textMuted,
    textAlign: 'center',
    paddingVertical: 20,
  },
  catRow: {
    marginBottom: 14,
  },
  catHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  catLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  catDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  catName: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.text,
  },
  catCount: {
    fontSize: 12,
    color: theme.colors.textMuted,
    fontWeight: '700',
  },
  barBg: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFg: {
    height: '100%',
    borderRadius: 4,
  },
  priorityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  priorityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  priorityLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.text,
    width: 60,
  },
  priorityCount: {
    fontSize: 12,
    color: theme.colors.textMuted,
    fontWeight: '700',
    width: 50,
    textAlign: 'right',
  },
  priorityBar: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  priorityBarFg: {
    height: '100%',
    borderRadius: 3,
  },
  motivCard: {
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  motivIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  motivTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: 2,
  },
  motivText: {
    fontSize: 12,
    color: theme.colors.textMuted,
    lineHeight: 17,
    flex: 1,
  },
});
