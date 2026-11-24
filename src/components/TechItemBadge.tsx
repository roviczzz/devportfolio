import { useState } from 'react';
import { getOptimizedUrl } from '../utils/images';
import type { TechStackItem } from '../utils/types';

interface TechItemBadgeProps {
  item: Pick<TechStackItem, 'name' | 'icon_url'>;
}

export default function TechItemBadge({ item }: TechItemBadgeProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const iconUrl = item.icon_url?.trim() || '';
  const hasValidIcon = Boolean(iconUrl) && failedUrl !== iconUrl;

  if (hasValidIcon) {
    return (
      <span
        className="tech-item tech-item-logo"
        title={item.name}
        aria-label={item.name}
      >
        <img
          src={getOptimizedUrl(iconUrl, 64, 64)}
          alt={item.name}
          loading="lazy"
          decoding="async"
          onError={() => setFailedUrl(iconUrl)}
        />
      </span>
    );
  }

  return <span className="tech-item">{item.name}</span>;
}
