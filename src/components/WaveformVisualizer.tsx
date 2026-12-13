import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface WaveformVisualizerProps {
  isPlaying: boolean;
  barCount?: number;
  height?: number;
  barWidth?: number;
  gap?: number;
  color?: string;
  style?: ViewStyle;
}

export function WaveformVisualizer({
  isPlaying,
  barCount = 5,
  height = 20,
  barWidth = 3,
  gap = 3,
  color,
  style,
}: WaveformVisualizerProps) {
  const { colors, reduceMotion } = useTheme();
  const barColor = color ?? colors.secondary;
  const animsRef = useRef<Animated.Value[]>(
    Array.from({ length: barCount }, (_, i) => new Animated.Value(0.28 + (i % 3) * 0.2))
  );

  useEffect(() => {
    const anims = animsRef.current;
    if (!isPlaying || reduceMotion) {
      anims.forEach((val, idx) => {
        Animated.timing(val, {
          toValue: isPlaying ? 0.55 - (idx % 2) * 0.2 : 0.22,
          duration: 180,
          useNativeDriver: true,
        }).start();
      });
      return;
    }

    const loops = anims.map((val, idx) => {
      const duration = 260 + ((idx * 97) % 210);
      const peak = 0.72 + ((idx * 23) % 28) / 100;
      const floor = 0.2 + (idx % 3) * 0.08;
      return Animated.loop(
        Animated.sequence([
          Animated.timing(val, {
            toValue: peak,
            duration,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(val, {
            toValue: floor,
            duration: duration + 30,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ])
      );
    });

    loops.forEach((loop) => loop.start());
    return () => {
      loops.forEach((loop) => loop.stop());
    };
  }, [isPlaying, reduceMotion]);

  return (
    <View style={[styles.row, { height, gap }, style]}>
      {animsRef.current.map((val, index) => (
        <Animated.View
          key={index}
          style={{
            width: barWidth,
            height,
            borderRadius: barWidth / 2,
            backgroundColor: barColor,
            transform: [{ scaleY: val }],
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
