import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Pressable,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Background } from '../components/Background';
import { Header } from '../components/Header';
import { ReminderCard } from '../components/ReminderCard';
import { GlassCard } from '../components/GlassCard';
import { CategoryPill } from '../components/CategoryPill';
import { EmptyState } from '../components/EmptyState';
import { FAB } from '../components/FAB';
import { theme } from '../theme';
import { loadReminders, saveReminders } from '../storage';
import { Category, DEFAULT_CATEGORIES, Reminder } from '../types';
import { getGreeting, groupByDate } from '../utils';
import * as Haptics from 'expo-haptics';
import { RootStackParamList } from '../navigation';

type Filter = 'upcoming' | 'today' | 'completed' | 'all';

export const HomeScreen: React.FC = () => {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [categories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [filter, setFilter] = useState<Filter>('upcoming');
  const [activeCategory, setActiveCategory] = useState<string | 'all'>('all');
  const [refreshing, setRefreshing] = useState(false);

  const reload = useCallback(async () => {
    const list = await loadReminders();
    setReminders(list);
  }, []);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  }, [reload]);

  const toggleComplete = useCallback(
    async (id: string) => {
      const next = reminders.map((r) =>
        r.id === id ? { ...r, completed: !r.completed } : r
      );
      setReminders(next);
      await saveReminders(next);
    },
    [reminders]
  );

  const deleteReminder = useCallback(
    (id: string) => {
      Alert.alert('Delete reminder', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const next = reminders.filter((r) => r.id !== id);
            setReminders(next);
            await saveReminders(next);
          },
        },
      ]);
    },
    [reminders]
  );

  // Stats
  const stats = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    const todayCount = reminders.filter((r) => {
      const d = new Date(r.datetime);
      return d >= todayStart && d < todayEnd;
    }).length;
    const upcomingCount = reminders.filter(
      (r) => !r.completed && new Date(r.datetime).getTime() >= now.getTime()
    ).length;
    const completedCount = reminders.filter((r) => r.completed).length;
    const overdueCount = reminders.filter(
      (r) => !r.completed && new Date(r.datetime).getTime() < now.getTime()
    ).length;
    return { todayCount, upcomingCount, completedCount, overdueCount };
  }, [reminders]);

  const filtered = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    let list = reminders;
    if (filter === 'today') {
      list = list.filter((r) => {
        const d = new Date(r.datetime);
        return d >= todayStart && d < todayEnd;
      });
    } else if (filter === 'upcoming') {
      list = list.filter((r) => !r.completed);
    } else if (filter === 'completed') {
      list = list.filter((r) => r.completed);
    }
    if (activeCategory !== 'all') {
      list = list.filter((r) => r.categoryId === activeCategory);
    }
    // Sort: incomplete first by time, then completed at end
    return list.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return new Date(a.datetime).getTime() - new Date(b.datetime).getTime();
    });
  }, [reminders, filter, activeCategory]);

  const grouped = useMemo(() => groupByDate(filtered), [filtered]);

  const getCategory = (id: string) => categories.find((c) => c.id === id);

  const renderItem = ({ item }: { item: { label: string; items: Reminder[] } }) => (
    <View style={styles.group}>
      <View style={styles.groupHeader}>
        <Text style={styles.groupTitle}>{item.label}</Text>
        <View style={styles.groupLine} />
        <Text style={styles.groupCount}>
          {item.items.length} {item.items.length === 1 ? 'reminder' : 'reminders'}
        </Text>
      </View>
      {item.items.map((r) => (
        <ReminderCard
          key={r.id}
          reminder={r}
          category={getCategory(r.categoryId)}
          onPress={() => {
            Haptics.selectionAsync();
            nav.navigate('Detail', { id: r.id });
          }}
          onToggleComplete={() => toggleComplete(r.id)}
        />
      ))}
    </View>
  );

  return (
    <Background>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <Header
          title="Reminders"
          subtitle={getGreeting()}
          rightIcon="stats-chart-outline"
          onRightPress={() => nav.navigate('Stats')}
          rightBadge={stats.overdueCount}
        />
        <FlatList
          data={grouped}
          keyExtractor={(item) => item.label}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.colors.primary}
            />
          }
          ListHeaderComponent={
            <View>
              {/* Hero stats card */}
              <GlassCard style={styles.hero} intensity={40}>
                <View style={styles.heroLeft}>
                  <Text style={styles.heroLabel}>Today</Text>
                  <Text style={styles.heroValue}>{stats.todayCount}</Text>
                  <Text style={styles.heroSub}>
                    {stats.todayCount === 0
                      ? 'No reminders today'
                      : stats.todayCount === 1
                      ? 'reminder scheduled'
                      : 'reminders scheduled'}
                  </Text>
                </View>
                <View style={styles.heroRight}>
                  <View style={styles.statPill}>
                    <Ionicons
                      name="checkmark-circle"
                      size={14}
                      color={theme.colors.success}
                    />
                    <Text style={styles.statPillText}>
                      {stats.completedCount} done
                    </Text>
                  </View>
                  <View style={styles.statPill}>
                    <Ionicons
                      name="time"
                      size={14}
                      color={theme.colors.primary}
                    />
                    <Text style={styles.statPillText}>
                      {stats.upcomingCount} upcoming
                    </Text>
                  </View>
                  {stats.overdueCount > 0 && (
                    <View
                      style={[
                        styles.statPill,
                        { backgroundColor: 'rgba(239,68,68,0.15)' },
                      ]}
                    >
                      <Ionicons
                        name="alert-circle"
                        size={14}
                        color={theme.colors.danger}
                      />
                      <Text
                        style={[
                          styles.statPillText,
                          { color: theme.colors.danger },
                        ]}
                      >
                        {stats.overdueCount} overdue
                      </Text>
                    </View>
                  )}
                </View>
              </GlassCard>

              {/* Filter tabs */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.tabs}
              >
                {(
                  [
                    { key: 'upcoming', label: 'Upcoming', icon: 'time-outline' },
                    { key: 'today', label: 'Today', icon: 'today-outline' },
                    { key: 'all', label: 'All', icon: 'list-outline' },
                    { key: 'completed', label: 'Completed', icon: 'checkmark-done-outline' },
                  ] as { key: Filter; label: string; icon: any }[]
                ).map((f) => {
                  const selected = filter === f.key;
                  return (
                    <Pressable
                      key={f.key}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setFilter(f.key);
                      }}
                      style={[
                        styles.tab,
                        {
                          backgroundColor: selected
                            ? theme.colors.primary
                            : 'rgba(255,255,255,0.6)',
                          borderColor: selected
                            ? theme.colors.primary
                            : 'rgba(255,255,255,0.85)',
                        },
                      ]}
                    >
                      <Ionicons
                        name={f.icon}
                        size={14}
                        color={selected ? '#fff' : theme.colors.textMuted}
                      />
                      <Text
                        style={[
                          styles.tabText,
                          { color: selected ? '#fff' : theme.colors.textMuted },
                        ]}
                      >
                        {f.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {/* Categories */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categories}
              >
                <Pressable
                  onPress={() => setActiveCategory('all')}
                  style={[
                    styles.allChip,
                    {
                      backgroundColor:
                        activeCategory === 'all'
                          ? theme.colors.text
                          : 'rgba(255,255,255,0.6)',
                      borderColor:
                        activeCategory === 'all'
                          ? theme.colors.text
                          : 'rgba(255,255,255,0.85)',
                    },
                  ]}
                >
                  <Ionicons
                    name="apps-outline"
                    size={12}
                    color={activeCategory === 'all' ? '#fff' : theme.colors.textMuted}
                  />
                  <Text
                    style={[
                      styles.allChipText,
                      {
                        color:
                          activeCategory === 'all'
                            ? '#fff'
                            : theme.colors.textMuted,
                      },
                    ]}
                  >
                    All
                  </Text>
                </Pressable>
                {categories.map((c) => (
                  <CategoryPill
                    key={c.id}
                    category={c}
                    selected={activeCategory === c.id}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setActiveCategory(c.id);
                    }}
                    compact
                  />
                ))}
              </ScrollView>
            </View>
          }
          ListEmptyComponent={
            <EmptyState
              icon={
                filter === 'completed'
                  ? 'checkmark-done-outline'
                  : 'water-outline'
              }
              title={
                filter === 'completed'
                  ? 'Nothing completed yet'
                  : filter === 'today'
                  ? 'Nothing for today'
                  : 'Crystal clear!'
              }
              message={
                filter === 'completed'
                  ? 'Complete a reminder to see it here.'
                  : 'You have no reminders. Tap the + button to add your first one.'
              }
            />
          }
        />
        <FAB onPress={() => nav.navigate('Add', {})} />
      </SafeAreaView>
    </Background>
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 110,
  },
  hero: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  heroLeft: {
    flex: 1,
  },
  heroLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  heroValue: {
    fontSize: 48,
    fontWeight: '800',
    color: theme.colors.text,
    lineHeight: 56,
    marginTop: -2,
  },
  heroSub: {
    fontSize: 12,
    color: theme.colors.textMuted,
    fontWeight: '600',
  },
  heroRight: {
    gap: 6,
    alignItems: 'flex-end',
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.7)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radius.pill,
  },
  statPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.text,
  },
  tabs: {
    paddingBottom: 12,
    gap: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
  },
  categories: {
    paddingBottom: 16,
    gap: 8,
  },
  allChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
  },
  allChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  group: {
    marginBottom: 8,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 6,
  },
  groupTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.text,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  groupLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.divider,
    marginHorizontal: 10,
  },
  groupCount: {
    fontSize: 11,
    color: theme.colors.textLight,
    fontWeight: '600',
  },
});
