import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import {
  ACCENT_PALETTES,
  AccentKey,
  ColorScheme,
  DARK_COLORS,
  LIGHT_COLORS,
  ThemeMode,
} from './tokens';

interface ThemeContextValue {
  colors: ColorScheme;
  themeMode: ThemeMode;
  accentKey: AccentKey;
  reduceMotion: boolean;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  colors: DARK_COLORS,
  themeMode: 'dark',
  accentKey: 'violet',
  reduceMotion: false,
  isDark: true,
});

interface ThemeProviderProps {
  themeMode: ThemeMode;
  accentKey: AccentKey;
  reduceMotion: boolean;
  children: React.ReactNode;
}

export function ThemeProvider({
  themeMode,
  accentKey,
  reduceMotion,
  children,
}: ThemeProviderProps) {
  const systemScheme = useColorScheme();

  const value = useMemo<ThemeContextValue>(() => {
    const isDark =
      themeMode === 'dark' ||
      (themeMode === 'system' && systemScheme !== 'light');

    const base = isDark ? DARK_COLORS : LIGHT_COLORS;
    const accent = ACCENT_PALETTES[accentKey] ?? ACCENT_PALETTES.violet;

    const colors: ColorScheme = {
      ...base,
      primary: isDark ? accent.darkPrimary : accent.lightPrimary,
      primaryContainer: accent.container,
      onPrimaryContainer: accent.onContainer,
      secondary: isDark ? accent.secondaryDark : accent.secondaryLight,
    };

    return {
      colors,
      themeMode,
      accentKey,
      reduceMotion,
      isDark,
    };
  }, [themeMode, accentKey, reduceMotion, systemScheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
