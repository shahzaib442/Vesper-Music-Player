import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { LAYOUT, RADIUS, SPACING, TYPOGRAPHY } from '../theme/tokens';
import { usePlayer } from '../context/MusicPlayerContext';
import { MiniPlayer } from './MiniPlayer';

const TAB_ICONS: Record<
  string,
  { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }
> = {
  HomeTab: { active: 'home', inactive: 'home-outline' },
  LibraryTab: { active: 'library', inactive: 'library-outline' },
  PlaylistsTab: { active: 'musical-notes', inactive: 'musical-notes-outline' },
  FavoritesTab: { active: 'heart', inactive: 'heart-outline' },
  SettingsTab: { active: 'settings', inactive: 'settings-outline' },
};

const TAB_LABELS: Record<string, string> = {
  HomeTab: 'Home',
  LibraryTab: 'Library',
  PlaylistsTab: 'Playlists',
  FavoritesTab: 'Favorites',
  SettingsTab: 'Settings',
};

export function BottomNavBar({ state, navigation }: BottomTabBarProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const {
    currentTrack,
    isPlaying,
    togglePlayPause,
    stopAndClear,
    playNext,
    openNowPlaying,
  } = usePlayer();

  return (
    <View
      style={[
        styles.wrapper,
        {
          paddingBottom: Math.max(insets.bottom, SPACING.xs),
          backgroundColor: colors.surfaceContainerLowest,
        },
      ]}
    >
      {currentTrack && (
        <MiniPlayer
          track={currentTrack}
          isPlaying={isPlaying}
          onPress={openNowPlaying}
          onPlayPause={togglePlayPause}
          onNext={playNext}
          onClose={stopAndClear}
        />
      )}

      <View
        style={[
          styles.tabBar,
          {
            borderTopColor: colors.outlineVariant + '33',
          },
        ]}
      >
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const iconConfig = TAB_ICONS[route.name] ?? {
            active: 'ellipse',
            inactive: 'ellipse-outline',
          };
          const label = TAB_LABELS[route.name] ?? route.name;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={styles.tabItem}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={label}
            >
              <View
                style={[
                  styles.iconPill,
                  isFocused && isDark && {
                    backgroundColor: colors.primaryContainer + '33',
                  },
                ]}
              >
                <Ionicons
                  name={isFocused ? iconConfig.active : iconConfig.inactive}
                  size={21}
                  color={isFocused ? colors.primary : colors.onSurfaceVariant}
                />
              </View>
              <Text
                style={[
                  TYPOGRAPHY.labelSm,
                  {
                    color: isFocused ? colors.primary : colors.onSurfaceVariant,
                  },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  tabBar: {
    height: LAYOUT.tabBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: SPACING.xs,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconPill: {
    width: 48,
    height: 28,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
