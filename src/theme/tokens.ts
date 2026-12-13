export type ThemeMode = 'dark' | 'light' | 'system';

export type AccentKey = 'violet' | 'cyan' | 'rose' | 'emerald';

export interface AccentPalette {
  key: AccentKey;
  label: string;
  container: string;
  darkPrimary: string;
  lightPrimary: string;
  onContainer: string;
  secondaryDark: string;
  secondaryLight: string;
}

export const ACCENT_PALETTES: Record<AccentKey, AccentPalette> = {
  violet: {
    key: 'violet',
    label: 'Electric Violet',
    container: '#7C3AED',
    darkPrimary: '#D2BBFF',
    lightPrimary: '#630ED4',
    onContainer: '#EDE0FF',
    secondaryDark: '#5DE6FF',
    secondaryLight: '#006877',
  },
  cyan: {
    key: 'cyan',
    label: 'Studio Cyan',
    container: '#0891B2',
    darkPrimary: '#67E8F9',
    lightPrimary: '#0E7490',
    onContainer: '#ECFEFF',
    secondaryDark: '#D2BBFF',
    secondaryLight: '#630ED4',
  },
  rose: {
    key: 'rose',
    label: 'Velvet Rose',
    container: '#E11D48',
    darkPrimary: '#FDA4AF',
    lightPrimary: '#BE123C',
    onContainer: '#FFF1F2',
    secondaryDark: '#FDBA74',
    secondaryLight: '#C2410C',
  },
  emerald: {
    key: 'emerald',
    label: 'Signal Emerald',
    container: '#059669',
    darkPrimary: '#6EE7B7',
    lightPrimary: '#047857',
    onContainer: '#ECFDF5',
    secondaryDark: '#5DE6FF',
    secondaryLight: '#006877',
  },
};

export interface ColorScheme {
  isDark: boolean;
  background: string;
  surface: string;
  surfaceDim: string;
  surfaceBright: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  onBackground: string;
  onSurface: string;
  onSurfaceVariant: string;
  surfaceVariant: string;
  outline: string;
  outlineVariant: string;
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  tertiary: string;
  error: string;
  errorContainer: string;
  onErrorContainer: string;
  success: string;
  scrim: string;
}

export const DARK_COLORS: ColorScheme = {
  isDark: true,
  background: '#131318',
  surface: '#131318',
  surfaceDim: '#131318',
  surfaceBright: '#39393E',
  surfaceContainerLowest: '#0E0E13',
  surfaceContainerLow: '#1B1B20',
  surfaceContainer: '#1F1F24',
  surfaceContainerHigh: '#2A292F',
  surfaceContainerHighest: '#35343A',
  onBackground: '#E4E1E9',
  onSurface: '#E4E1E9',
  onSurfaceVariant: '#CCC3D8',
  surfaceVariant: '#4A4455',
  outline: '#958DA1',
  outlineVariant: '#4A4455',
  primary: '#D2BBFF',
  onPrimary: '#3F008E',
  primaryContainer: '#7C3AED',
  onPrimaryContainer: '#EDE0FF',
  secondary: '#5DE6FF',
  onSecondary: '#00363E',
  secondaryContainer: '#00CBE6',
  tertiary: '#FFB784',
  error: '#FFB4AB',
  errorContainer: '#93000A',
  onErrorContainer: '#FFDAD6',
  success: '#22C55E',
  scrim: 'rgba(10, 10, 14, 0.72)',
};

export const LIGHT_COLORS: ColorScheme = {
  isDark: false,
  background: '#FBF8FF',
  surface: '#FBF8FF',
  surfaceDim: '#DCD9E0',
  surfaceBright: '#FBF8FF',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#F6F2FA',
  surfaceContainer: '#F0ECF4',
  surfaceContainerHigh: '#EAE7EE',
  surfaceContainerHighest: '#E4E1E9',
  onBackground: '#1B1B20',
  onSurface: '#1B1B20',
  onSurfaceVariant: '#4A4455',
  surfaceVariant: '#E9DEF4',
  outline: '#7B7487',
  outlineVariant: '#CCC3D8',
  primary: '#630ED4',
  onPrimary: '#FFFFFF',
  primaryContainer: '#7C3AED',
  onPrimaryContainer: '#EDE0FF',
  secondary: '#006877',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#3FE1FD',
  tertiary: '#7D3D00',
  error: '#BA1A1A',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
  success: '#16A34A',
  scrim: 'rgba(19, 19, 24, 0.45)',
};

export const SPACING = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  pageMargin: 20,
  section: 28,
} as const;

export const RADIUS = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
} as const;

export const LAYOUT = {
  miniPlayerHeight: 64,
  tabBarHeight: 64,
  bottomClearance: 148,
} as const;

export const MOTION = {
  stateChange: 120,
  surfaceEnter: 260,
  surfaceExit: 180,
  artworkTransition: 320,
} as const;

export const FONTS = {
  displayBold: 'RedHatText_700Bold',
  displaySemiBold: 'RedHatText_600SemiBold',
  displayMedium: 'RedHatText_500Medium',
  bodyRegular: 'InstrumentSans_400Regular',
  bodyMedium: 'InstrumentSans_500Medium',
  bodySemiBold: 'InstrumentSans_600SemiBold',
  bodyBold: 'InstrumentSans_700Bold',
  monoMedium: 'SplineSansMono_500Medium',
  monoRegular: 'SplineSansMono_400Regular',
} as const;

export const TYPOGRAPHY = {
  displayLg: {
    fontFamily: FONTS.displayBold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.25,
  },
  headlineLg: {
    fontFamily: FONTS.displayBold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.25,
  },
  headlineMd: {
    fontFamily: FONTS.displayBold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.15,
  },
  headlineSm: {
    fontFamily: FONTS.displaySemiBold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: 0,
  },
  titleMd: {
    fontFamily: FONTS.bodySemiBold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: 0,
  },
  bodyLg: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
  },
  bodyMd: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  },
  bodySm: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.1,
  },
  labelLg: {
    fontFamily: FONTS.bodySemiBold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0.1,
  },
  labelMd: {
    fontFamily: FONTS.bodySemiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  labelSm: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.3,
  },
  monoSm: {
    fontFamily: FONTS.monoMedium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.2,
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
  },
} as const;
