import { useState, useRef } from 'react';
import { supabase } from '../../utils/supabase';
import { ImagePreviewModal } from './ImagePreviewModal';

interface MultiImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  folder?: string;
}

export default function MultiImageUploader({ images, onChange, folder = 'projects' }: MultiImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState('');
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragSourceRef = useRef<number | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const ext = file.name.split('.').pop();
    const filePath = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await supabase.storage
      .from('portfolio-assets')
      .upload(filePath, file);

    if (error) {
      console.error('Upload error:', error);
      setUploading(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('portfolio-assets')
      .getPublicUrl(filePath);

    onChange([...images, publicUrl]);
    setUploading(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  const removeImage = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleUpload}
          disabled={uploading}
          className="admin-input"
          style={{ flex: 1, padding: '0.4rem' }}
        />
        {uploading && <span style={{ fontSize: '0.8rem', color: '#888', alignSelf: 'center' }}>Uploading...</span>}
      </div>
      {images.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {images.map((url, i) => (
            <div
              key={url}
              draggable
              onDragStart={() => { dragSourceRef.current = i; }}
              onDragEnter={(e) => { e.preventDefault(); setDragOverIdx(i); }}
              onDragOver={(e) => e.preventDefault()}
              onDragLeave={() => setDragOverIdx(null)}
              onDrop={() => {
                const from = dragSourceRef.current;
                if (from === null || from === i) return;
                const reordered = [...images];
                const [removed] = reordered.splice(from, 1);
                reordered.splice(i, 0, removed);
                onChange(reordered);
                dragSourceRef.current = null;
                setDragOverIdx(null);
              }}
              onDragEnd={() => { dragSourceRef.current = null; setDragOverIdx(null); }}
              style={{
                position: 'relative', width: 80, height: 60,
                opacity: dragOverIdx === i ? 0.5 : 1,
                outline: dragOverIdx === i ? '2px dashed #007aff' : undefined,
                outlineOffset: -2,
                transition: 'opacity 0.12s',
              }}
            >
              <img
                src={url}
                alt={`Image ${i + 1}`}
                onClick={() => setPreview(url)}
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 6, cursor: 'grab' }}
              />
              <div style={{
                position: 'absolute', top: 2, left: 2,
                background: 'rgba(0,0,0,0.55)', color: '#fff',
                borderRadius: 4, fontSize: '0.6rem', padding: '1px 5px',
                lineHeight: '14px', pointerEvents: 'none',
              }}>{i + 1}</div>
              <button
                type="button"
                onClick={() => removeImage(i)}
                style={{
                  position: 'absolute',
                  top: -6,
                  right: -6,
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  border: 'none',
                  background: '#ff3b30',
                  color: '#fff',
                  fontSize: '0.7rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 1,
                }}
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      )}
      {images.length > 0 && (
        <p style={{ fontSize: '0.7rem', color: '#8e8e93', marginTop: 4, marginBottom: 0 }}>
          Drag thumbnails to reorder
        </p>
      )}
      {preview && <ImagePreviewModal src={preview} onClose={() => setPreview('')} />}
    </div>
  );
}
