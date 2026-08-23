import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';
import * as Haptics from 'expo-haptics';

type Props = {
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
};

export const FAB: React.FC<Props> = ({ onPress, icon = 'add' }) => {
  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress();
      }}
      style={({ pressed }) => [
        styles.fab,
        pressed && { transform: [{ scale: 0.94 }] },
      ]}
    >
      <BlurView intensity={50} tint="light" style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={['#60A5FA', '#2563EB']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[StyleSheet.absoluteFill, { opacity: 0.95 }]}
      />
      <View style={styles.inner}>
        <Ionicons name={icon} size={28} color="#fff" />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 22,
    bottom: 28,
    width: 62,
    height: 62,
    borderRadius: 31,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 12,
  },
  inner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
