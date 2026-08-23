import React, { useEffect } from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  withDelay,
  interpolate,
} from 'react-native-reanimated';
import { theme } from '../theme';

const { width, height } = Dimensions.get('window');

const Orb = ({
  size,
  color,
  startX,
  startY,
  delay,
  duration,
  rangeX,
  rangeY,
}: {
  size: number;
  color: string;
  startX: number;
  startY: number;
  delay: number;
  duration: number;
  rangeX: number;
  rangeY: number;
}) => {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }),
        -1,
        true
      )
    );
  }, []);

  const style = useAnimatedStyle(() => {
    const tx = interpolate(t.value, [0, 1], [0, rangeX]);
    const ty = interpolate(t.value, [0, 1], [0, rangeY]);
    const scale = interpolate(t.value, [0, 0.5, 1], [1, 1.12, 1]);
    return {
      transform: [{ translateX: tx }, { translateY: ty }, { scale }],
    };
  });

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          left: startX - size / 2,
          top: startY - size / 2,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
};

export const Background: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[
          theme.colors.bgGradientStart,
          theme.colors.bgGradientMid,
          theme.colors.bgGradientEnd,
        ]}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />
      {/* Floating orbs add the "liquid" depth */}
      <Orb
        size={width * 0.9}
        color={theme.colors.orb1}
        startX={-width * 0.2}
        startY={height * 0.12}
        delay={0}
        duration={9000}
        rangeX={30}
        rangeY={-40}
      />
      <Orb
        size={width * 0.7}
        color={theme.colors.orb2}
        startX={width * 1.1}
        startY={height * 0.05}
        delay={800}
        duration={11000}
        rangeX={-40}
        rangeY={30}
      />
      <Orb
        size={width * 1.1}
        color={theme.colors.orb3}
        startX={width * 0.5}
        startY={height * 0.85}
        delay={400}
        duration={13000}
        rangeX={50}
        rangeY={-30}
      />
      <Orb
        size={width * 0.5}
        color={theme.colors.sky}
        startX={width * 0.2}
        startY={height * 0.55}
        delay={1200}
        duration={10000}
        rangeX={-30}
        rangeY={40}
      />
      {/* Subtle frosted overlay to make text readable */}
      <View style={styles.overlay} pointerEvents="none" />
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
});
