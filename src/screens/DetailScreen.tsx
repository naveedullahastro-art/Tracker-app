import React, { useEffect, useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Background } from '../components/Background';
import { Header } from '../components/Header';
import { GlassCard } from '../components/GlassCard';
import { theme } from '../theme';
import { loadReminders, saveReminders } from '../storage';
import { Category, DEFAULT_CATEGORIES, Reminder } from '../types';
import { RootStackParamList } from '../navigation';
import { formatDateLong, formatTime, getCountdown } from '../utils';
import * as Haptics from 'expo-haptics';

const priorityMeta = {
  high: { color: '#EF4444', label: 'High Priority', icon: 'flame' as const },
  medium: { color: '#F59E0B', label: 'Medium Priority', icon: 'ellipse' as const },
  low: { color: '#10B981', label: 'Low Priority', icon: 'leaf-outline' as const },
};

const repeatLabels: Record<string, string> = {
  none: 'No repeat',
  daily: 'Repeats daily',
  weekly: 'Repeats weekly',
  monthly: 'Repeats monthly',
};

export const DetailScreen: React.FC = () => {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Detail'>>();
  const { id } = route.params;
  const [reminder, setReminder] = useState<Reminder | null>(null);
  const [category, setCategory] = useState<Category | undefined>();

  const load = useCallback(async () => {
    const list = await loadReminders();
    const r = list.find((x) => x.id === id);
    setReminder(r ?? null);
    if (r) {
      setCategory(DEFAULT_CATEGORIES.find((c) => c.id === r.categoryId));
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const toggleComplete = async () => {
    if (!reminder) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const next = (await loadReminders()).map((r) =>
      r.id === id ? { ...r, completed: !r.completed } : r
    );
    await saveReminders(next);
    load();
  };

  const onDelete = () => {
    if (!reminder) return;
    Alert.alert('Delete reminder', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const next = (await loadReminders()).filter((r) => r.id !== id);
          await saveReminders(next);
          nav.goBack();
        },
      },
    ]);
  };

  if (!reminder) {
    return (
      <Background>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <Header
            title="Reminder"
            leftIcon="chevron-back"
            onLeftPress={() => nav.goBack()}
          />
          <View style={styles.missing}>
            <Text style={styles.missingText}>Reminder not found</Text>
          </View>
        </SafeAreaView>
      </Background>
    );
  }

  const p = priorityMeta[reminder.priority];
  const isOverdue =
    !reminder.completed && new Date(reminder.datetime).getTime() < Date.now();

  return (
    <Background>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <Header
          title="Details"
          leftIcon="chevron-back"
          onLeftPress={() => nav.goBack()}
          rightIcon="create-outline"
          onRightPress={() =>
            nav.navigate('Add', {
              id: reminder.id,
              title: reminder.title,
              notes: reminder.notes,
              datetime: reminder.datetime,
              categoryId: reminder.categoryId,
              priority: reminder.priority,
              repeat: reminder.repeat ?? 'none',
            })
          }
        />
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Hero card with status */}
          <GlassCard
            style={styles.hero}
            intensity={50}
            variant="strong"
          >
            <View
              style={[
                styles.statusBar,
                {
                  backgroundColor: reminder.completed
                    ? theme.colors.success
                    : isOverdue
                    ? theme.colors.danger
                    : p.color,
                },
              ]}
            />
            <View style={styles.heroIconWrap}>
              {category && (
                <View
                  style={[
                    styles.categoryIcon,
                    { backgroundColor: category.color },
                  ]}
                >
                  <Ionicons
                    name={category.icon as any}
                    size={32}
                    color="#fff"
                  />
                </View>
              )}
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: reminder.completed
                      ? theme.colors.success
                      : isOverdue
                      ? theme.colors.danger
                      : p.color,
                  },
                ]}
              >
                <Ionicons
                  name={
                    reminder.completed
                      ? 'checkmark-done'
                      : isOverdue
                      ? 'alert'
                      : p.icon
                  }
                  size={14}
                  color="#fff"
                />
                <Text style={styles.statusText}>
                  {reminder.completed
                    ? 'Completed'
                    : isOverdue
                    ? 'Overdue'
                    : p.label}
                </Text>
              </View>
            </View>
            <Text
              style={[
                styles.title,
                reminder.completed && styles.titleDone,
              ]}
            >
              {reminder.title}
            </Text>
            <Text style={styles.countdown}>
              {reminder.completed
                ? 'Task completed'
                : `${getCountdown(reminder.datetime)}`}
            </Text>
          </GlassCard>

          {/* Date & time card */}
          <GlassCard style={styles.sectionCard} intensity={30}>
            <View style={styles.sectionHeader}>
              <Ionicons
                name="calendar-outline"
                size={18}
                color={theme.colors.primary}
              />
              <Text style={styles.sectionTitle}>When</Text>
            </View>
            <Text style={styles.bigValue}>{formatDateLong(reminder.datetime)}</Text>
            <Text style={styles.subValue}>at {formatTime(reminder.datetime)}</Text>
            {reminder.repeat && reminder.repeat !== 'none' && (
              <View style={styles.repeatRow}>
                <Ionicons
                  name="repeat"
                  size={14}
                  color={theme.colors.primary}
                />
                <Text style={styles.repeatText}>
                  {repeatLabels[reminder.repeat]}
                </Text>
              </View>
            )}
          </GlassCard>

          {/* Category */}
          {category && (
            <GlassCard style={styles.sectionCard} intensity={30}>
              <View style={styles.sectionHeader}>
                <Ionicons
                  name="pricetag-outline"
                  size={18}
                  color={theme.colors.primary}
                />
                <Text style={styles.sectionTitle}>Category</Text>
              </View>
              <View style={styles.categoryRow}>
                <View
                  style={[
                    styles.categoryBadge,
                    { backgroundColor: category.color },
                  ]}
                >
                  <Ionicons
                    name={category.icon as any}
                    size={16}
                    color="#fff"
                  />
                </View>
                <Text style={styles.categoryName}>{category.name}</Text>
              </View>
            </GlassCard>
          )}

          {/* Notes */}
          {reminder.notes ? (
            <GlassCard style={styles.sectionCard} intensity={30}>
              <View style={styles.sectionHeader}>
                <Ionicons
                  name="document-text-outline"
                  size={18}
                  color={theme.colors.primary}
                />
                <Text style={styles.sectionTitle}>Notes</Text>
              </View>
              <Text style={styles.notes}>{reminder.notes}</Text>
            </GlassCard>
          ) : null}

          {/* Action buttons */}
          <Pressable
            onPress={toggleComplete}
            style={({ pressed }) => [
              styles.primaryAction,
              {
                backgroundColor: reminder.completed
                  ? theme.colors.success
                  : theme.colors.primary,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Ionicons
              name={
                reminder.completed
                  ? 'close-circle-outline'
                  : 'checkmark-circle-outline'
              }
              size={20}
              color="#fff"
            />
            <Text style={styles.primaryActionText}>
              {reminder.completed
                ? 'Mark as Not Done'
                : 'Mark as Complete'}
            </Text>
          </Pressable>

          <View style={styles.secondaryActions}>
            <Pressable
              onPress={() =>
                nav.navigate('Add', {
                  id: reminder.id,
                  title: reminder.title,
                  notes: reminder.notes,
                  datetime: reminder.datetime,
                  categoryId: reminder.categoryId,
                  priority: reminder.priority,
                  repeat: reminder.repeat ?? 'none',
                })
              }
              style={({ pressed }) => [
                styles.secondaryAction,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Ionicons
                name="create-outline"
                size={18}
                color={theme.colors.primary}
              />
              <Text style={styles.secondaryActionText}>Edit</Text>
            </Pressable>
            <Pressable
              onPress={onDelete}
              style={({ pressed }) => [
                styles.secondaryAction,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Ionicons
                name="trash-outline"
                size={18}
                color={theme.colors.danger}
              />
              <Text
                style={[
                  styles.secondaryActionText,
                  { color: theme.colors.danger },
                ]}
              >
                Delete
              </Text>
            </Pressable>
          </View>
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
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missingText: {
    fontSize: 16,
    color: theme.colors.textMuted,
    fontWeight: '600',
  },
  hero: {
    padding: 24,
    paddingTop: 28,
    alignItems: 'center',
    marginBottom: 14,
    overflow: 'hidden',
  },
  statusBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  heroIconWrap: {
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  categoryIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.8)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: theme.radius.pill,
  },
  statusText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: 4,
    lineHeight: 30,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: theme.colors.textLight,
  },
  countdown: {
    fontSize: 13,
    color: theme.colors.textMuted,
    fontWeight: '600',
  },
  sectionCard: {
    padding: 16,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: theme.colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  bigValue: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  subValue: {
    fontSize: 14,
    color: theme.colors.textMuted,
    fontWeight: '600',
    marginTop: 2,
  },
  repeatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: theme.colors.divider,
  },
  repeatText: {
    fontSize: 13,
    color: theme.colors.primary,
    fontWeight: '700',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  categoryBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  notes: {
    fontSize: 14,
    color: theme.colors.text,
    lineHeight: 22,
  },
  primaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: theme.radius.xl,
    marginTop: 10,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
  },
  primaryActionText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  secondaryAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.7)',
    paddingVertical: 14,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.85)',
  },
  secondaryActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.primary,
  },
});
