import { ArrowUpRight, Moon, Sun } from 'lucide-react';
import type { Theme } from '../utils/types';

interface ContactLinksWidgetProps {
  email?: string;
  resumeUrl?: string;
  theme?: Theme;
  onToggleTheme?: () => void;
}

export default function ContactLinksWidget({
  email,
  resumeUrl,
  theme = 'dark',
  onToggleTheme,
}: ContactLinksWidgetProps) {
  const resolvedEmail = email || 'rovic.rodriguez@proton.me';
  const isDark = theme === 'dark';
  const actionLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <>
      <a href={`mailto:${resolvedEmail}`} className="hero-link">
        Contact Me
        <ArrowUpRight size={15} />
      </a>
      <a href={resumeUrl || undefined} target="_blank" rel="noreferrer" className="hero-link">
        Resume
        <ArrowUpRight size={15} />
      </a>
      {onToggleTheme && (
        <button
          type="button"
          className="hero-link theme-toggle-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleTheme();
          }}
          aria-label={actionLabel}
          title={actionLabel}
        >
          <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
          {isDark ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      )}
    </>
  );
}
