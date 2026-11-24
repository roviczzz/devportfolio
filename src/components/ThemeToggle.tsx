import { Moon, Sun } from 'lucide-react';
import { Tooltip } from './ui/tooltip-group';
import type { Theme } from '../utils/types';

interface ThemeToggleProps {
  theme: Theme;
  onToggle: () => void;
}

export default function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isDark = theme === 'dark';
  const actionLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  const tooltipLabel = isDark ? 'Light mode' : 'Dark mode';

  return (
    <Tooltip label={tooltipLabel} side="top">
      <button
        type="button"
        className="theme-toggle-btn"
        onClick={(e) => {
          e.currentTarget.blur();
          onToggle();
        }}
        aria-label={actionLabel}
        title={actionLabel}
      >
        {isDark ? <Sun size={15} /> : <Moon size={15} />}
      </button>
    </Tooltip>
  );
}
