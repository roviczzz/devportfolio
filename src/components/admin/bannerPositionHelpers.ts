import type React from 'react';
import type { CoverPosition } from '../../utils/types';

export const BANNER_ASPECT_W = 380;
export const BANNER_ASPECT_H = 140;
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 3;
export const DEFAULT_ZOOM = 1;

export const clampCoordinate = (v: number): number => Math.round(Math.max(0, Math.min(100, v)));

export const clampZoom = (v: number): number =>
  Math.round(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, v)) * 100) / 100;

export const getCoverImageStyle = (pos?: CoverPosition | null): React.CSSProperties => {
  const x = clampCoordinate(pos?.x ?? 50);
  const y = clampCoordinate(pos?.y ?? 50);
  const zoom = clampZoom(pos?.zoom ?? DEFAULT_ZOOM);
  return {
    objectPosition: `${x}% ${y}%`,
    ...(zoom > 1 ? { transform: `scale(${zoom})`, transformOrigin: `${x}% ${y}%` } : {}),
  };
};
