import { useState, useEffect, type ReactNode } from 'react';
import { useSpring, a } from 'react-spring';

interface CollapsibleCardProps {
  info: ReactNode;
  details: ReactNode;
  actions: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  maxHeight?: number;
}

export default function CollapsibleCard({ info, details, actions, defaultOpen = false, open, maxHeight = 2000 }: CollapsibleCardProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open !== undefined ? open : internalOpen;
  const toggle = () => { if (open === undefined) setInternalOpen(!internalOpen); };

  useEffect(() => {
    if (open !== undefined) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setInternalOpen(open);
    }
  }, [open]);

  const spring = useSpring({
    opacity: isOpen ? 1 : 0,
    maxHeight: isOpen ? maxHeight : 0,
    transform: isOpen ? 'translateY(0)' : 'translateY(-8px)',
    config: { tension: 260, friction: 28 },
    overflow: 'hidden',
  });

  return (
    <div className="admin-item-row" style={{ flexDirection: 'column', padding: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '0.85rem 1.25rem' }}>
        <div
          style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}
          onClick={toggle}
        >
          {info}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexShrink: 0, marginLeft: '1rem' }}>
          {actions}
          <span
            onClick={toggle}
            style={{ fontSize: '0.7rem', color: '#86868b', cursor: 'pointer', padding: '0.25rem', transition: 'transform 0.2s', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
          >
            &#9660;
          </span>
        </div>
      </div>
      <a.div style={{ ...spring, width: '100%' }}>
        <div style={{ padding: '0 1.25rem 0.85rem', borderTop: '1px solid #f0f0f0', marginTop: '-0.3rem', paddingTop: '0.75rem' }}>
          {details}
        </div>
      </a.div>
    </div>
  );
}
