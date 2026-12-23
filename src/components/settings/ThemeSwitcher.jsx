import { useTheme } from '@/context/ThemeContext';

const THEME_OPTIONS = [
  { id: 'default', label: 'Default', swatchClass: 'swatch-default' },
  { id: 'light', label: 'Light', swatchClass: 'swatch-light' },
  { id: 'dark', label: 'Dark', swatchClass: 'swatch-dark' },
];

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="settings-section">
      <span className="settings-section-label">Theme</span>
      <div className="settings-theme-grid" role="radiogroup" aria-label="Choose dashboard theme">
        {THEME_OPTIONS.map((option) => {
          const active = theme === option.id;
          return (
            <button
              key={option.id}
              type="button"
              className={`theme-choice-card${active ? ' is-selected' : ''}`}
              data-theme-choice={option.id}
              role="radio"
              aria-checked={active}
              onClick={() => setTheme(option.id)}
            >
              <span className={`theme-swatch ${option.swatchClass}`} aria-hidden="true">
                <i />
                <b />
              </span>
              <strong>{option.label}</strong>
            </button>
          );
        })}
      </div>
    </div>
  );
}
