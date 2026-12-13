import { useContext } from 'react';
import { ThemeContext, type ThemeContextValue } from './theme-provider';
import type { ThemeColors } from './tokens';

/** Returns the active theme scheme, colors and preference setter. */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return context;
}

/** Returns the active light or dark semantic color tokens. */
export function useThemeColors(): ThemeColors {
  const { colors } = useTheme();
  return colors;
}
