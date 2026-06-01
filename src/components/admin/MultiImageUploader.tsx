import { useState, useRef } from 'react';
import { supabase } from '../../utils/supabase';
import { ImagePreviewModal } from './ImagePreviewModal';

interface MultiImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
}

export default function MultiImageUploader({ images, onChange }: MultiImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const ext = file.name.split('.').pop();
    const filePath = `projects/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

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
            <div key={i} style={{ position: 'relative', width: 80, height: 60 }}>
              <img
                src={url}
                alt={`Image ${i + 1}`}
                onClick={() => setPreview(url)}
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 6, cursor: 'pointer' }}
              />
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
      {preview && <ImagePreviewModal src={preview} onClose={() => setPreview('')} />}
    </div>
  );
}
