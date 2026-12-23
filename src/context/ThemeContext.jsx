import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS, readStorage, writeStorage } from '@/utils/storage';

const ThemeContext = createContext(null);

const VALID_THEMES = ['default', 'light', 'dark'];

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.THEME, 'default');
    return VALID_THEMES.includes(saved) ? saved : 'default';
  });

  useEffect(() => {
    document.body.classList.remove('theme-light', 'theme-dark');
    if (theme === 'light') {
      document.body.classList.add('theme-light');
    } else if (theme === 'dark') {
      document.body.classList.add('theme-dark');
    }
    writeStorage(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      setTheme: (nextTheme) => {
        if (VALID_THEMES.includes(nextTheme)) {
          setThemeState(nextTheme);
        }
      },
      isDark: theme === 'dark',
    }),
    [theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside a ThemeProvider');
  }
  return ctx;
}
