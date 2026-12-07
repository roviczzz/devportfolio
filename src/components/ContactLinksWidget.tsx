import { ArrowUpRight, BookOpen, FileText, Mail } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import type { Theme, TransitionOrigin } from '../utils/types';

interface ContactLinksWidgetProps {
  email?: string;
  resumeUrl?: string;
  theme?: Theme;
  onToggleTheme?: (origin?: TransitionOrigin) => void;
}

export default function ContactLinksWidget({
  email,
  resumeUrl,
  theme,
  onToggleTheme,
}: ContactLinksWidgetProps) {
  const resolvedEmail = email || 'rovic.rodriguez@proton.me';

  return (
    <>
      <a href={`mailto:${resolvedEmail}`} className="hero-link">
        <span className="hero-link-label">
          <Mail size={16} aria-hidden="true" />
          Contact Me
        </span>
        <ArrowUpRight size={15} aria-hidden="true" />
      </a>
      <a href={resumeUrl || undefined} target="_blank" rel="noreferrer" className="hero-link">
        <span className="hero-link-label">
          <FileText size={16} aria-hidden="true" />
          Resume
        </span>
        <ArrowUpRight size={15} aria-hidden="true" />
      </a>
      <a href="https://simplyblogged.onrender.com/" target="_blank" rel="noreferrer" className="hero-link">
        <span className="hero-link-label">
          <BookOpen size={16} aria-hidden="true" />
          Blog
        </span>
        <ArrowUpRight size={15} aria-hidden="true" />
      </a>
      {theme && onToggleTheme && (
        <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
      )}
    </>
  );
}
