import React, { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '../theme/ThemeContext';
import { usePlayer } from '../context/MusicPlayerContext';
import { Track } from '../types/music';
import { BottomNavBar } from '../components/BottomNavBar';
import { SongActionsSheet } from '../components/SongActionsSheet';
import { PlaylistModal } from '../components/PlaylistModal';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { LibraryScreen } from '../screens/LibraryScreen';
import { AllSongsScreen } from '../screens/AllSongsScreen';
import { PlaylistsScreen } from '../screens/PlaylistsScreen';
import { FavoritesScreen } from '../screens/FavoritesScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { NowPlayingScreen } from '../screens/NowPlayingScreen';
import { QueueScreen } from '../screens/QueueScreen';

const Tab = createBottomTabNavigator();
const LibraryStack = createNativeStackNavigator();

function LibraryStackNavigator() {
  return (
    <LibraryStack.Navigator screenOptions={{ headerShown: false }}>
      <LibraryStack.Screen name="LibraryHome" component={LibraryScreen} />
      <LibraryStack.Screen name="AllSongs" component={AllSongsScreen} />
    </LibraryStack.Navigator>
  );
}

export function AppNavigator() {
  const { colors, isDark } = useTheme();
  const {
    isHydrated,
    settings,
    playlists,
    actionTrack,
    closeSongActions,
    isFavorite,
    toggleFavorite,
    playTrack,
    playNextInQueue,
    addToQueue,
    addTrackToPlaylist,
    createPlaylist,
  } = usePlayer();

  const [pendingPlaylistTrack, setPendingPlaylistTrack] =
    useState<Track | null>(null);

  if (!isHydrated) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size="large" color={colors.primaryContainer} />
      </View>
    );
  }

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      primary: colors.primary,
      background: colors.background,
      card: colors.surfaceContainerLowest,
      text: colors.onSurface,
      border: colors.outlineVariant,
      notification: colors.primaryContainer,
    },
  };

  if (!settings.hasCompletedOnboarding) {
    return (
      <>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <OnboardingScreen />
      </>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <Tab.Navigator
        tabBar={(props) => <BottomNavBar {...props} />}
        screenOptions={{ headerShown: false, animation: 'none' }}
      >
        <Tab.Screen name="HomeTab" component={HomeScreen} />
        <Tab.Screen name="LibraryTab" component={LibraryStackNavigator} />
        <Tab.Screen name="PlaylistsTab" component={PlaylistsScreen} />
        <Tab.Screen name="FavoritesTab" component={FavoritesScreen} />
        <Tab.Screen name="SettingsTab" component={SettingsScreen} />
      </Tab.Navigator>

      <NowPlayingScreen />
      <QueueScreen />

      <SongActionsSheet
        visible={Boolean(actionTrack)}
        track={actionTrack}
        isFavorite={actionTrack ? isFavorite(actionTrack.id) : false}
        playlists={playlists}
        onClose={closeSongActions}
        onPlay={(track) => playTrack(track)}
        onPlayNext={playNextInQueue}
        onAddToQueue={addToQueue}
        onToggleFavorite={toggleFavorite}
        onAddToPlaylist={addTrackToPlaylist}
        onCreatePlaylistWithTrack={(track) => setPendingPlaylistTrack(track)}
      />

      <PlaylistModal
        visible={Boolean(pendingPlaylistTrack)}
        title="New playlist"
        submitLabel="Create & add"
        onCancel={() => setPendingPlaylistTrack(null)}
        onSubmit={(name) => {
          createPlaylist(name, pendingPlaylistTrack?.id);
          setPendingPlaylistTrack(null);
        }}
      />
    </NavigationContainer>
  );
}
