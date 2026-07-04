import { useEffect } from 'react';
import { useSpring, a } from '@react-spring/web';

interface CertPreviewModalProps {
  imageUrl: string;
  credentialUrl?: string | null;
  name: string;
  onClose: () => void;
}

export default function CertPreviewModal({ imageUrl, credentialUrl, name, onClose }: CertPreviewModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const overlaySpring = useSpring({ opacity: 1, from: { opacity: 0 } });
  const contentSpring = useSpring({
    opacity: 1, transform: 'scale(1) translateY(0)',
    from: { opacity: 0, transform: 'scale(0.92) translateY(12px)' },
    config: { tension: 280, friction: 26 },
  });

  return (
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
      <a.div
        style={{
          ...contentSpring,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          cursor: 'default',
        }}
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
      >
        <img
          src={imageUrl}
          alt={name}
          style={{
            maxWidth: 'min(90vw, 700px)',
            maxHeight: 'min(75vh, 500px)',
            borderRadius: 12,
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            objectFit: 'contain',
          }}
        />
        <div style={{ display: 'flex', gap: 12 }}>
          {credentialUrl && (
            <a
              href={credentialUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                padding: '8px 20px',
                borderRadius: 8,
                background: '#262126',
                color: '#fff',
                fontSize: '13px',
                fontWeight: 600,
                textDecoration: 'none',
                cursor: 'pointer',
              }}
            >
              View Credential
            </a>
          )}
          <button
            onClick={onClose}
            style={{
              padding: '8px 20px',
              borderRadius: 8,
              background: 'rgba(255,255,255,0.15)',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 500,
              border: 'none',
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        </div>
      </a.div>
    </a.div>
  );
}
