import React, { createContext, useContext, useState, ReactNode } from 'react';

export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  bgPrimary: string;
  bgSecondary: string;
  bgHeader: string;
  bgTabBar: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentLight: string;
  accentText: string;
  cardBg: string;
  inputBg: string;
  statusBarStyle: 'light' | 'dark';
  badgeBg: string;
  badgeText: string;
  pillBg: string;
  success: string;
  danger: string;
  isDark: boolean;
}

const lightColors: ThemeColors = {
  bgPrimary: '#f8fafc',
  bgSecondary: '#ffffff',
  bgHeader: '#ffffff',
  bgTabBar: '#ffffff',
  border: '#e2e8f0',
  textPrimary: '#0f172a',
  textSecondary: '#475569',
  textMuted: '#64748b',
  accent: '#0284c7',
  accentLight: '#e0f2fe',
  accentText: '#0369a1',
  cardBg: '#ffffff',
  inputBg: '#f1f5f9',
  statusBarStyle: 'dark',
  badgeBg: '#e0f2fe',
  badgeText: '#0369a1',
  pillBg: '#f1f5f9',
  success: '#10b981',
  danger: '#ef4444',
  isDark: false,
};

const darkColors: ThemeColors = {
  bgPrimary: '#070b14',
  bgSecondary: '#0b132b',
  bgHeader: 'rgba(11, 19, 43, 0.95)',
  bgTabBar: '#0a101d',
  border: 'rgba(255, 255, 255, 0.08)',
  textPrimary: '#ffffff',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',
  accent: '#38bdf8',
  accentLight: 'rgba(56, 189, 248, 0.15)',
  accentText: '#38bdf8',
  cardBg: '#0d172e',
  inputBg: '#111c38',
  statusBarStyle: 'light',
  badgeBg: 'rgba(56, 189, 248, 0.15)',
  badgeText: '#38bdf8',
  pillBg: 'rgba(255, 255, 255, 0.05)',
  success: '#10b981',
  danger: '#f43f5e',
  isDark: true,
};

interface ThemeContextType {
  theme: ThemeMode;
  colors: ThemeColors;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  colors: lightColors,
  isDark: false,
  toggleTheme: () => {},
  setTheme: () => {},
});

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>('light');

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
  };

  const colors = theme === 'light' ? lightColors : darkColors;
  const isDark = theme === 'dark';

  return (
    <ThemeContext.Provider value={{ theme, colors, isDark, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);