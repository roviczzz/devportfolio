import { ArrowUpRight } from 'lucide-react';

interface ContactLinksWidgetProps {
  email?: string;
  resumeUrl?: string;
}

export default function ContactLinksWidget({
  email,
  resumeUrl,
}: ContactLinksWidgetProps) {
  const resolvedEmail = email || 'rovic.rodriguez@proton.me';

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
    </>
  );
}
