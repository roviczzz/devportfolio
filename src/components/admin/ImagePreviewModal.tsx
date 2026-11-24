import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useSpring, a } from 'react-spring';

interface ImagePreviewModalProps {
  src: string;
  onClose: () => void;
}

export function ImagePreviewModal({ src, onClose }: ImagePreviewModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const overlaySpring = useSpring({ opacity: 1, from: { opacity: 0 } });
  const imgSpring = useSpring({ opacity: 1, transform: 'scale(1)', from: { opacity: 0, transform: 'scale(0.9)' }, config: { tension: 280, friction: 26 } });

  return createPortal(
    <a.div
      style={{
        ...overlaySpring,
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0,0,0,0.6)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'zoom-out',
      }}
      onClick={onClose}
    >
      <a.img
        src={src}
        alt="Preview"
        style={{
          ...imgSpring,
          maxWidth: 'min(90vw, 700px)',
          maxHeight: 'min(85vh, 600px)',
          borderRadius: 12,
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          objectFit: 'contain',
          cursor: 'default',
        }}
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
      />
    </a.div>,
    document.body
  );
}
