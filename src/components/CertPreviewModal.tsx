import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSpring, a } from '@react-spring/web';

interface CertPreviewModalProps {
  imageUrl: string;
  credentialUrl?: string | null;
  name: string;
  issuer?: string | null;
  onClose: () => void;
}

const IOSSpinner = () => (
  <>
    <style>{`@keyframes ios-spin { 100% { transform: rotate(360deg); } }`}</style>
    <svg viewBox="0 0 100 100" style={{ width: 40, height: 40, animation: 'ios-spin 1s steps(12) infinite' }}>
      <g transform="translate(50 50)">
        {[...Array(12)].map((_, i) => (
          <line
            key={i}
            y1="17"
            y2="29"
            stroke="#999"
            strokeWidth="8"
            strokeLinecap="round"
            transform={`rotate(${i * 30})`}
            opacity={0.1 + (i / 12) * 0.9}
          />
        ))}
      </g>
    </svg>
  </>
);

export default function CertPreviewModal({ imageUrl, credentialUrl, name, issuer, onClose }: CertPreviewModalProps) {
  const [isLoaded, setIsLoaded] = useState(false);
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

  const headerSpring = useSpring({
    opacity: isLoaded ? 1 : 0.4,
    transform: isLoaded ? 'translateY(0px)' : 'translateY(-10px)',
    config: { tension: 280, friction: 24 }
  });

  const buttonsSpring = useSpring({
    opacity: isLoaded ? 1 : 0.4,
    transform: isLoaded ? 'translateY(0px)' : 'translateY(10px)',
    config: { tension: 280, friction: 24 }
  });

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
      <a.div
        style={{
          ...contentSpring,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          cursor: 'default',
          maxWidth: '90vw',
        }}
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
      >
        <a.div style={{ ...headerSpring, textAlign: 'center', margin: '0 0 4px 0' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#fff', letterSpacing: '-0.3px', margin: 0 }}>
            {name}
          </h2>
          {issuer && (
            <p style={{ fontSize: '14px', fontWeight: 400, color: 'rgba(255, 255, 255, 0.65)', margin: '4px 0 0 0' }}>
              {issuer}
            </p>
          )}
        </a.div>
        <div style={{ position: 'relative', width: '600px', maxWidth: '90vw', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: !isLoaded ? 200 : 'auto' }}>
          {!isLoaded && (
            <div style={{ position: 'absolute', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IOSSpinner />
            </div>
          )}
          <img
            src={imageUrl}
            alt={name}
            onLoad={() => setIsLoaded(true)}
            style={{
              width: '100%',
              height: 'auto',
              maxHeight: 'min(75vh, 500px)',
              borderRadius: 12,
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              objectFit: 'contain',
              opacity: isLoaded ? 1 : 0,
              transition: 'opacity 0.2s ease-in-out',
            }}
          />
        </div>
        <a.div style={{ ...buttonsSpring, display: 'flex', gap: 12 }}>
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
        </a.div>
      </a.div>
    </a.div>,
    document.body
  );
}
