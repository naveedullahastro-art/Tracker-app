import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Platform,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from './GlassCard';
import { theme } from '../theme';
import { formatDateLong, formatTime } from '../utils';

type Props = {
  value: string;
  onChange: (iso: string) => void;
};

export const DateTimeField: React.FC<Props> = ({ value, onChange }) => {
  const [mode, setMode] = useState<'date' | 'time' | null>(null);
  const [tempDate, setTempDate] = useState(new Date(value));

  const date = new Date(value);

  const onDateChange = (event: any, selected?: Date) => {
    if (Platform.OS === 'android') {
      setMode(null);
    }
    if (selected) {
      // Update temp value
      const merged = new Date(date);
      merged.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
      if (mode === 'time') {
        merged.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
      }
      setTempDate(merged);
      if (Platform.OS === 'android' && mode === 'date') {
        setMode('time');
      } else if (Platform.OS === 'android' && mode === 'time') {
        onChange(merged.toISOString());
      } else if (Platform.OS === 'ios') {
        onChange(merged.toISOString());
      }
    } else if (Platform.OS === 'android') {
      setMode(null);
    }
  };

  const openPicker = (m: 'date' | 'time') => {
    setTempDate(new Date(value));
    setMode(m);
  };

  const confirmIOS = () => {
    onChange(tempDate.toISOString());
    setMode(null);
  };

  return (
    <View>
      <View style={styles.row}>
        <Pressable
          onPress={() => openPicker('date')}
          style={({ pressed }) => [styles.field, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name="calendar-outline" size={18} color={theme.colors.primary} />
          <Text style={styles.fieldText}>{formatDateLong(value)}</Text>
        </Pressable>
        <Pressable
          onPress={() => openPicker('time')}
          style={({ pressed }) => [styles.field, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name="time-outline" size={18} color={theme.colors.primary} />
          <Text style={styles.fieldText}>{formatTime(value)}</Text>
        </Pressable>
      </View>

      {Platform.OS === 'ios' && mode && (
        <Modal transparent animationType="fade" visible>
          <Pressable style={styles.modalBg} onPress={() => setMode(null)}>
            <GlassCard
              style={styles.modalCard}
              variant="strong"
              intensity={60}
            >
              <Text style={styles.modalTitle}>
                Pick {mode === 'date' ? 'Date' : 'Time'}
              </Text>
              <DateTimePicker
                value={tempDate}
                mode={mode}
                display="spinner"
                onChange={onDateChange}
                themeVariant="light"
                minimumDate={new Date()}
              />
              <View style={styles.modalActions}>
                <Pressable
                  onPress={() => setMode(null)}
                  style={[styles.modalBtn, { backgroundColor: 'rgba(15,23,42,0.06)' }]}
                >
                  <Text style={[styles.modalBtnText, { color: theme.colors.textMuted }]}>
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  onPress={confirmIOS}
                  style={[styles.modalBtn, { backgroundColor: theme.colors.primary }]}
                >
                  <Text style={[styles.modalBtnText, { color: '#fff' }]}>Done</Text>
                </Pressable>
              </View>
            </GlassCard>
          </Pressable>
        </Modal>
      )}

      {Platform.OS === 'android' && mode === 'date' && (
        <DateTimePicker
          value={tempDate}
          mode="date"
          onChange={onDateChange}
          minimumDate={new Date()}
        />
      )}
      {Platform.OS === 'android' && mode === 'time' && (
        <DateTimePicker value={tempDate} mode="time" onChange={onDateChange} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: theme.radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.85)',
  },
  fieldText: {
    fontSize: 13,
    color: theme.colors.text,
    fontWeight: '600',
    flex: 1,
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    padding: 18,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 8,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    alignItems: 'center',
  },
  modalBtnText: {
    fontWeight: '700',
    fontSize: 14,
  },
});
