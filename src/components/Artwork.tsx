import React from 'react';
import { Image, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { getArtworkGradient } from '../utils/format';
import { RADIUS } from '../theme/tokens';

interface ArtworkProps {
  uri?: string;
  seed: number;
  size: number;
  borderRadius?: number;
  iconName?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
}

export function Artwork({
  uri,
  seed,
  size,
  borderRadius = RADIUS.md,
  iconName = 'musical-notes',
  style,
}: ArtworkProps) {
  const [c1, c2, c3] = getArtworkGradient(seed);

  if (uri) {
    return (
      <View
        style={[
          styles.base,
          { width: size, height: size, borderRadius },
          style,
        ]}
      >
        <Image
          source={{ uri }}
          style={{ width: '100%', height: '100%' }}
          resizeMode="cover"
        />
      </View>
    );
  }

  const iconSize = Math.max(16, Math.round(size * 0.34));

  return (
    <LinearGradient
      colors={[c1, c2, c3]}
      start={{ x: 0.1, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={[
        styles.base,
        styles.placeholder,
        { width: size, height: size, borderRadius },
        style,
      ]}
    >
      <View
        style={[
          styles.ring,
          {
            width: Math.round(size * 0.72),
            height: Math.round(size * 0.72),
            borderRadius: Math.round(size * 0.36),
          },
        ]}
      />
      <Ionicons
        name={iconName}
        size={iconSize}
        color="rgba(237, 224, 255, 0.78)"
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
});
