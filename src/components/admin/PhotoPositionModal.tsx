import { useState, useRef, useEffect, useCallback } from 'react';

const CONTAINER_W = 280;
const CONTAINER_H = 190;

interface PhotoPositionModalProps {
  src: string;
  initialX: number;
  initialY: number;
  onSave: (x: number, y: number) => void;
  onClose: () => void;
}

export default function PhotoPositionModal({ src, initialX, initialY, onSave, onClose }: PhotoPositionModalProps) {
  const [pos, setPos] = useState({ x: initialX, y: initialY });
  const dragging = useRef(false);
  const startPos = useRef({ x: 0, y: 0, posX: 0, posY: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const clamp = (v: number) => Math.round(Math.max(0, Math.min(100, v)));

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    dragging.current = true;
    startPos.current = { x: e.clientX, y: e.clientY, posX: pos.x, posY: pos.y };
    containerRef.current?.setPointerCapture(e.pointerId);
  }, [pos]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging.current) return;
    e.preventDefault();
    const dx = e.clientX - startPos.current.x;
    const dy = e.clientY - startPos.current.y;
    setPos({
      x: clamp(startPos.current.posX - (dx / CONTAINER_W) * 100),
      y: clamp(startPos.current.posY - (dy / CONTAINER_H) * 100),
    });
  }, []);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    dragging.current = false;
    containerRef.current?.releasePointerCapture(e.pointerId);
  }, []);

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: 14, padding: '1.25rem',
          width: 380, boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
          userSelect: 'none',
        }}
      >
        <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', color: '#1d1d1f' }}>
          Adjust Photo Position
        </h3>

        <div
          ref={containerRef}
          style={{
            width: '100%', height: 0, paddingBottom: `${(CONTAINER_H / CONTAINER_W) * 100}%`,
            position: 'relative', overflow: 'hidden', borderRadius: 10,
            background: '#000', cursor: 'grab',
            touchAction: 'none',
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDragStart={(e) => e.preventDefault()}
        >
          <img
            src={src}
            alt=""
            draggable={false}
            style={{
              position: 'absolute', inset: 0,
              width: '100%', height: '100%',
              objectFit: 'cover',
              objectPosition: `${pos.x}% ${pos.y}%`,
              pointerEvents: 'none',
              userSelect: 'none', WebkitUserSelect: 'none',
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 10, fontSize: '0.8rem', color: '#555' }}>
          <span>X: {pos.x}%</span>
          <span>Y: {pos.y}%</span>
        </div>

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: '1rem' }}>
          <button className="admin-btn" onClick={onClose}>Cancel</button>
          <button className="admin-btn admin-btn-primary" onClick={() => { onSave(pos.x, pos.y); onClose(); }}>
            Save Position
          </button>
        </div>
      </div>
    </div>
  );
}
