import * as SystemUI from 'expo-system-ui';
import { StatusBar } from 'expo-status-bar';
import { createContext, useEffect, type ReactNode } from 'react';
import { useColorScheme, View } from 'react-native';
import { useThemeStore } from './theme.store';
import {
  PALETTES,
  THEME_VARS,
  type ResolvedTheme,
  type ThemeColors,
  type ThemePreference,
} from './tokens';

/** Value exposed by ThemeContext. */
export type ThemeContextValue = {
  scheme: ResolvedTheme;
  colors: ThemeColors;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
};

/** React context providing active theme tokens and preference switcher. */
export const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Resolves the effective light or dark scheme from user preference and OS setting. */
export function resolveColorScheme(
  preference: ThemePreference,
  systemScheme: 'light' | 'dark' | null | undefined,
): ResolvedTheme {
  if (preference === 'light' || preference === 'dark') {
    return preference;
  }
  const resolved: ResolvedTheme = systemScheme === 'dark' ? 'dark' : 'light';
  return resolved;
}

type ThemeProviderProps = {
  children: ReactNode;
};

/** Injects light/dark CSS variables and keeps the Android system window color in sync. */
export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const preference = useThemeStore((state) => state.preference);
  const setPreference = useThemeStore((state) => state.setPreference);

  const scheme = resolveColorScheme(preference, systemScheme);
  const colors = PALETTES[scheme];

  // Sync the native root window color with the active theme.
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colors.background).catch(() => undefined);
  }, [colors.background]);

  const value: ThemeContextValue = {
    scheme,
    colors,
    preference,
    setPreference,
  };

  return (
    <ThemeContext.Provider value={value}>
      <View
        testID="theme-root"
        style={[THEME_VARS[scheme], { flex: 1, backgroundColor: colors.background }]}
      >
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        {children}
      </View>
    </ThemeContext.Provider>
  );
}
