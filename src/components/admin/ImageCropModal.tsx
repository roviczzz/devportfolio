import { useState, useRef } from 'react';
import type { ElementRef } from 'react';
import { createPortal } from 'react-dom';
import AvatarEditor from 'react-avatar-editor';

interface ImageCropModalProps {
  imageSrc: string;
  onCropComplete: (croppedBlob: Blob) => void;
  onCancel: () => void;
  aspect?: number; // Aspect ratio (e.g., 16/9, 1). Defaults to 1.
}

export function ImageCropModal({ imageSrc, onCropComplete, onCancel, aspect = 1 }: ImageCropModalProps) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const editorRef = useRef<ElementRef<typeof AvatarEditor>>(null);

  const cropWidth = 250;
  const cropHeight = Math.round(cropWidth / aspect);

  const handleConfirm = async () => {
    if (!editorRef.current) return;
    try {
      setIsProcessing(true);
      
      const canvas = editorRef.current.getImageScaledToCanvas();
      
      canvas.toBlob((blob: Blob | null) => {
        if (blob) {
          onCropComplete(blob);
        } else {
          console.error("Failed to extract blob from canvas");
        }
        setIsProcessing(false);
      }, 'image/webp', 0.95);
      
    } catch (e) {
      console.error(e);
      setIsProcessing(false);
    }
  };

  return createPortal(
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1000,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
    }}>
      <div style={{
        position: 'relative', width: '90vw', maxWidth: 400,
        backgroundColor: '#111', borderRadius: 8, overflow: 'hidden',
        display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '2rem 0'
      }}>
        <AvatarEditor
          ref={editorRef}
          image={imageSrc}
          width={cropWidth}
          height={cropHeight}
          border={50}
          color={[0, 0, 0, 0.6]} // RGBA
          scale={zoom}
          rotate={rotation}
          crossOrigin="anonymous"
        />
      </div>
      <div style={{ marginTop: '1rem', width: '90vw', maxWidth: 400, background: '#222', padding: '1rem', borderRadius: 8 }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
          <label style={{ color: '#fff', fontSize: '0.9rem', width: 60 }}>Zoom</label>
          <input 
            type="range" 
            min={0.5} max={3} step={0.5} 
            value={zoom} 
            onChange={(e) => setZoom(Number(e.target.value))}
            style={{ flex: 1 }}
          />
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
          <label style={{ color: '#fff', fontSize: '0.9rem', width: 60 }}>Rotate</label>
          <input 
            type="range" 
            min={0} max={360} step={1} 
            value={rotation} 
            onChange={(e) => setRotation(Number(e.target.value))}
            style={{ flex: 1 }}
          />
        </div>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
          <button 
            className="admin-btn admin-btn-secondary" 
            onClick={onCancel}
            disabled={isProcessing}
          >
            Cancel
          </button>
          <button 
            className="admin-btn admin-btn-primary" 
            onClick={handleConfirm}
            disabled={isProcessing}
          >
            {isProcessing ? 'Processing...' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
