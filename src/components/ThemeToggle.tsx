import { useRef, type CSSProperties } from 'react';
import { Moon, Sun } from 'lucide-react';
import type { Theme, TransitionOrigin } from '../utils/types';

interface ThemeToggleProps {
  theme: Theme;
  onToggleTheme: (origin?: TransitionOrigin) => void;
  className?: string;
  style?: CSSProperties | Record<string, unknown>;
}

export default function ThemeToggle({
  theme,
  onToggleTheme,
  className = '',
  style,
}: ThemeToggleProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isDark = theme === 'dark';
  const actionLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    let origin: TransitionOrigin | undefined;
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      origin = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
    onToggleTheme(origin);
  };

  return (
    <div className={`theme-toggle-row ${className}`.trim()} style={style as CSSProperties}>
      <span className="hero-link-label">
        {isDark ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
        Toggle Theme
      </span>
      <button
        ref={buttonRef}
        type="button"
        role="switch"
        aria-checked={isDark}
        className={`theme-switch${isDark ? ' is-dark' : ''}`}
        onClick={handleClick}
        aria-label={actionLabel}
        title={actionLabel}
      >
        <span className="theme-switch-thumb" aria-hidden="true" />
      </button>
    </div>
  );
}
