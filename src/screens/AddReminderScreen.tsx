import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Background } from '../components/Background';
import { Header } from '../components/Header';
import { GlassCard } from '../components/GlassCard';
import { DateTimeField } from '../components/DateTimeField';
import { CategoryPill } from '../components/CategoryPill';
import { theme } from '../theme';
import { DEFAULT_CATEGORIES, Priority, Reminder } from '../types';
import { loadReminders, saveReminders } from '../storage';
import { RootStackParamList } from '../navigation';
import * as Haptics from 'expo-haptics';

const defaultDate = () => {
  const d = new Date();
  d.setHours(d.getHours() + 1, 0, 0, 0);
  return d.toISOString();
};

const priorityOptions: { value: Priority; label: string; color: string; icon: any }[] = [
  { value: 'low', label: 'Low', color: '#10B981', icon: 'leaf-outline' },
  { value: 'medium', label: 'Medium', color: '#F59E0B', icon: 'ellipse' },
  { value: 'high', label: 'High', color: '#EF4444', icon: 'flame' },
];

const repeatOptions: { value: 'none' | 'daily' | 'weekly' | 'monthly'; label: string; icon: any }[] = [
  { value: 'none', label: 'None', icon: 'close-circle-outline' },
  { value: 'daily', label: 'Daily', icon: 'sunny-outline' },
  { value: 'weekly', label: 'Weekly', icon: 'calendar-outline' },
  { value: 'monthly', label: 'Monthly', icon: 'calendar-number-outline' },
];

export const AddReminderScreen: React.FC = () => {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Add'>>();
  const editingId = route.params?.id;

  const [title, setTitle] = useState(route.params?.title ?? '');
  const [notes, setNotes] = useState(route.params?.notes ?? '');
  const [datetime, setDatetime] = useState(
    route.params?.datetime ?? defaultDate()
  );
  const [categoryId, setCategoryId] = useState(
    route.params?.categoryId ?? DEFAULT_CATEGORIES[0].id
  );
  const [priority, setPriority] = useState<Priority>(
    route.params?.priority ?? 'medium'
  );
  const [repeat, setRepeat] = useState<'none' | 'daily' | 'weekly' | 'monthly'>(
    route.params?.repeat ?? 'none'
  );

  const canSave = title.trim().length > 0;

  const onSave = async () => {
    if (!canSave) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const list = await loadReminders();
    if (editingId) {
      const next = list.map((r) =>
        r.id === editingId
          ? { ...r, title: title.trim(), notes: notes.trim(), datetime, categoryId, priority, repeat }
          : r
      );
      await saveReminders(next);
    } else {
      const newReminder: Reminder = {
        id: Date.now().toString(),
        title: title.trim(),
        notes: notes.trim() || undefined,
        datetime,
        categoryId,
        priority,
        completed: false,
        createdAt: new Date().toISOString(),
        repeat,
      };
      await saveReminders([newReminder, ...list]);
    }
    nav.goBack();
  };

  return (
    <Background>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <Header
          title={editingId ? 'Edit Reminder' : 'New Reminder'}
          subtitle="Stay on top of things"
          leftIcon="chevron-back"
          onLeftPress={() => nav.goBack()}
          rightIcon="checkmark"
          onRightPress={onSave}
        />
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Title input */}
            <GlassCard style={styles.card} intensity={30}>
              <Text style={styles.label}>Title</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="What do you need to remember?"
                placeholderTextColor={theme.colors.textLight}
                style={styles.titleInput}
                maxLength={80}
                returnKeyType="next"
              />
            </GlassCard>

            {/* Date & Time */}
            <GlassCard style={styles.card} intensity={30}>
              <Text style={styles.label}>When</Text>
              <DateTimeField value={datetime} onChange={setDatetime} />
            </GlassCard>

            {/* Category */}
            <GlassCard style={styles.card} intensity={30}>
              <Text style={styles.label}>Category</Text>
              <View style={styles.categoryGrid}>
                {DEFAULT_CATEGORIES.map((c) => (
                  <CategoryPill
                    key={c.id}
                    category={c}
                    selected={categoryId === c.id}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setCategoryId(c.id);
                    }}
                    compact
                  />
                ))}
              </View>
            </GlassCard>

            {/* Priority */}
            <GlassCard style={styles.card} intensity={30}>
              <Text style={styles.label}>Priority</Text>
              <View style={styles.row}>
                {priorityOptions.map((p) => {
                  const selected = priority === p.value;
                  return (
                    <Pressable
                      key={p.value}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setPriority(p.value);
                      }}
                      style={[
                        styles.priorityBtn,
                        {
                          backgroundColor: selected
                            ? p.color
                            : 'rgba(255,255,255,0.65)',
                          borderColor: selected
                            ? p.color
                            : 'rgba(255,255,255,0.85)',
                        },
                      ]}
                    >
                      <Ionicons
                        name={p.icon}
                        size={14}
                        color={selected ? '#fff' : p.color}
                      />
                      <Text
                        style={[
                          styles.priorityText,
                          { color: selected ? '#fff' : theme.colors.text },
                        ]}
                      >
                        {p.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </GlassCard>

            {/* Repeat */}
            <GlassCard style={styles.card} intensity={30}>
              <Text style={styles.label}>Repeat</Text>
              <View style={styles.row}>
                {repeatOptions.map((r) => {
                  const selected = repeat === r.value;
                  return (
                    <Pressable
                      key={r.value}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setRepeat(r.value);
                      }}
                      style={[
                        styles.repeatBtn,
                        {
                          backgroundColor: selected
                            ? theme.colors.primary
                            : 'rgba(255,255,255,0.65)',
                          borderColor: selected
                            ? theme.colors.primary
                            : 'rgba(255,255,255,0.85)',
                        },
                      ]}
                    >
                      <Ionicons
                        name={r.icon}
                        size={13}
                        color={selected ? '#fff' : theme.colors.primary}
                      />
                      <Text
                        style={[
                          styles.priorityText,
                          { color: selected ? '#fff' : theme.colors.text },
                        ]}
                      >
                        {r.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </GlassCard>

            {/* Notes */}
            <GlassCard style={styles.card} intensity={30}>
              <Text style={styles.label}>Notes (optional)</Text>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Add any extra details..."
                placeholderTextColor={theme.colors.textLight}
                style={styles.notesInput}
                multiline
                maxLength={300}
              />
              <Text style={styles.charCount}>{notes.length}/300</Text>
            </GlassCard>

            {/* Save button */}
            <Pressable
              onPress={onSave}
              disabled={!canSave}
              style={({ pressed }) => [
                styles.saveBtn,
                {
                  opacity: !canSave ? 0.5 : pressed ? 0.85 : 1,
                },
              ]}
            >
              <Ionicons name="checkmark-circle" size={20} color="#fff" />
              <Text style={styles.saveText}>
                {editingId ? 'Save Changes' : 'Add Reminder'}
              </Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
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
  card: {
    padding: 16,
    marginBottom: 12,
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    color: theme.colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  titleInput: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    paddingVertical: 6,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '700',
  },
  repeatBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
  },
  notesInput: {
    fontSize: 14,
    color: theme.colors.text,
    minHeight: 60,
    textAlignVertical: 'top',
    lineHeight: 20,
  },
  charCount: {
    fontSize: 10,
    color: theme.colors.textLight,
    textAlign: 'right',
    marginTop: 4,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: theme.colors.primary,
    paddingVertical: 16,
    borderRadius: theme.radius.xl,
    marginTop: 8,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  saveText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
});
