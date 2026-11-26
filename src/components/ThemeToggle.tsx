import { useRef, type CSSProperties } from 'react';
import { a } from '@react-spring/web';
import { Moon, Sun } from 'lucide-react';
import { Tooltip } from './ui/tooltip-group';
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
    <a.div className={`fixed-theme-toggle-wrap ${className}`.trim()} style={style as CSSProperties}>
      <Tooltip label={actionLabel} side="bottom" align="end">
        <button
          ref={buttonRef}
          type="button"
          className="fixed-theme-toggle"
          onClick={handleClick}
          aria-label={actionLabel}
          title={actionLabel}
        >
          {isDark ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </Tooltip>
    </a.div>
  );
}
