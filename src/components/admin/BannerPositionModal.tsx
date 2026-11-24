import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  BANNER_ASPECT_W,
  BANNER_ASPECT_H,
  MIN_ZOOM,
  MAX_ZOOM,
  DEFAULT_ZOOM,
  clampCoordinate,
  clampZoom,
  getCoverImageStyle,
} from './bannerPositionHelpers';

export interface BannerPositionModalProps {
  src: string;
  initialX?: number;
  initialY?: number;
  initialZoom?: number;
  onSave: (x: number, y: number, zoom: number) => void;
  onClose: () => void;
}

export default function BannerPositionModal({
  src,
  initialX = 50,
  initialY = 50,
  initialZoom = DEFAULT_ZOOM,
  onSave,
  onClose,
}: BannerPositionModalProps) {
  const [pos, setPos] = useState({
    x: clampCoordinate(initialX),
    y: clampCoordinate(initialY),
  });
  const [zoom, setZoom] = useState(() => clampZoom(initialZoom));
  const [isDragging, setIsDragging] = useState(false);
  const dragging = useRef(false);
  const startPos = useRef({ x: 0, y: 0, posX: 50, posY: 50 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    dragging.current = true;
    setIsDragging(true);
    startPos.current = { x: e.clientX, y: e.clientY, posX: pos.x, posY: pos.y };
    containerRef.current?.setPointerCapture(e.pointerId);
  }, [pos]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging.current) return;
    e.preventDefault();
    const container = containerRef.current;
    const width = container?.clientWidth || BANNER_ASPECT_W;
    const height = container?.clientHeight || BANNER_ASPECT_H;
    const dx = e.clientX - startPos.current.x;
    const dy = e.clientY - startPos.current.y;

    setPos({
      x: clampCoordinate(startPos.current.posX - (dx / width) * 100),
      y: clampCoordinate(startPos.current.posY - (dy / height) * 100),
    });
  }, []);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    dragging.current = false;
    setIsDragging(false);
    containerRef.current?.releasePointerCapture(e.pointerId);
  }, []);

  const setPreset = (y: number, x?: number) => {
    setPos((prev) => ({
      x: x !== undefined ? clampCoordinate(x) : prev.x,
      y: clampCoordinate(y),
    }));
  };

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0,0,0,0.5)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff',
          borderRadius: 12,
          padding: '1.25rem',
          width: '100%',
          maxWidth: 440,
          boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
          userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: '#1d1d1f' }}>
            Adjust Cover Display
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="admin-btn admin-btn-sm"
            style={{ border: 'none', background: 'transparent', fontSize: '1.1rem', cursor: 'pointer', color: '#888' }}
          >
            &times;
          </button>
        </div>
        <p style={{ margin: '0 0 0.75rem', fontSize: '0.78rem', color: '#666', lineHeight: 1.4 }}>
          Drag the image within the frame to set the banner focal point as seen on the project card.
        </p>

        <div
          ref={containerRef}
          style={{
            width: '100%',
            height: 0,
            paddingBottom: `${(BANNER_ASPECT_H / BANNER_ASPECT_W) * 100}%`,
            position: 'relative',
            overflow: 'hidden',
            borderRadius: 6,
            background: '#1d1d1f',
            cursor: isDragging ? 'grabbing' : 'grab',
            touchAction: 'none',
            border: '1px solid rgba(0,0,0,0.15)',
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDragStart={(e) => e.preventDefault()}
        >
          <img
            src={src}
            alt="Cover preview adjustment"
            draggable={false}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              ...getCoverImageStyle({ x: pos.x, y: pos.y, zoom }),
              pointerEvents: 'none',
              userSelect: 'none',
              WebkitUserSelect: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 6,
              right: 6,
              background: 'rgba(0,0,0,0.65)',
              color: '#fff',
              fontSize: '0.68rem',
              padding: '2px 6px',
              borderRadius: 4,
              pointerEvents: 'none',
            }}
          >
            {pos.x}% / {pos.y}%{zoom > 1 ? ` · ${zoom.toFixed(2)}x` : ''}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            marginTop: '0.75rem',
            fontSize: '0.78rem',
          }}
        >
          <span style={{ color: '#555', flexShrink: 0 }}>Zoom:</span>
          <input
            type="range"
            aria-label="Zoom"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(clampZoom(Number(e.target.value)))}
            style={{ flex: 1 }}
          />
          <span style={{ color: '#333', minWidth: 38, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
            {zoom.toFixed(2)}x
          </span>
          {zoom > 1 && (
            <button
              type="button"
              className="admin-btn admin-btn-sm"
              style={{ fontSize: '0.72rem', padding: '2px 8px' }}
              onClick={() => setZoom(DEFAULT_ZOOM)}
            >
              Reset Zoom
            </button>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '0.75rem',
            fontSize: '0.78rem',
          }}
        >
          <span style={{ color: '#555' }}>
            Presets:
          </span>
          <div style={{ display: 'flex', gap: '0.35rem' }}>
            <button
              type="button"
              className="admin-btn admin-btn-sm"
              style={{ fontSize: '0.72rem', padding: '2px 8px' }}
              onClick={() => setPreset(0, 50)}
            >
              Top
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-sm"
              style={{ fontSize: '0.72rem', padding: '2px 8px' }}
              onClick={() => setPreset(50, 50)}
            >
              Center
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-sm"
              style={{ fontSize: '0.72rem', padding: '2px 8px' }}
              onClick={() => setPreset(100, 50)}
            >
              Bottom
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: '1.25rem' }}>
          <button type="button" className="admin-btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={() => {
              onSave(pos.x, pos.y, zoom);
              onClose();
            }}
          >
            Apply Position
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
