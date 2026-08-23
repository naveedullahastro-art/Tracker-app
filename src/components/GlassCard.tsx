import React from 'react';
import { StyleSheet, View, ViewStyle, StyleProp, Pressable } from 'react-native';
import { BlurView } from 'expo-blur';
import { theme } from '../theme';

type GlassCardProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  tint?: 'light' | 'dark' | 'default';
  onPress?: () => void;
  variant?: 'default' | 'strong' | 'soft';
  borderRadius?: number;
  noBorder?: boolean;
};

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  intensity = 30,
  tint = 'light',
  onPress,
  variant = 'default',
  borderRadius = theme.radius.xl,
  noBorder = false,
}) => {
  const bg =
    variant === 'strong'
      ? theme.colors.glassStrong
      : variant === 'soft'
      ? theme.colors.glassSoft
      : theme.colors.glass;

  const borderColor = noBorder
    ? 'transparent'
    : variant === 'soft'
    ? theme.colors.glassBorderSoft
    : theme.colors.glassBorder;

  const Container = onPress ? Pressable : View;
  return (
    <Container
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: bg, borderColor, borderRadius },
        theme.glassShadow,
        style,
      ]}
    >
      <BlurView
        intensity={intensity}
        tint={tint}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {/* Subtle inner highlight at the top to mimic glass curvature */}
      <View
        style={[
          styles.innerHighlight,
          { borderRadius, backgroundColor: theme.colors.glassInnerHighlight },
        ]}
        pointerEvents="none"
      />
      <View style={{ position: 'relative', zIndex: 2 }}>{children}</View>
    </Container>
  );
};

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  innerHighlight: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 1,
    opacity: 0.7,
  },
});
