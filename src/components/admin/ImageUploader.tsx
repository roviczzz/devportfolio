import { useState } from 'react';
import { supabase } from '../../utils/supabase';
import { ImagePreviewModal } from './ImagePreviewModal';

interface ImageUploaderProps {
  onUpload: (url: string) => void;
  currentUrl?: string;
  folder?: string;
}

export default function ImageUploader({ onUpload, currentUrl, folder = '' }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState('');

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const ext = file.name.split('.').pop();
    const filePath = folder ? `${folder}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}` : `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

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

    onUpload(publicUrl);
    setUploading(false);
  };

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        onChange={handleUpload}
        disabled={uploading}
        className="admin-input"
        style={{ padding: '0.4rem' }}
      />
      {uploading && <p style={{ fontSize: '0.85rem', color: '#888', marginTop: '0.3rem' }}>Uploading...</p>}
      {currentUrl && (
        <img
          src={currentUrl}
          alt="Preview"
          onClick={() => setPreview(currentUrl)}
          style={{ marginTop: '0.5rem', maxWidth: 150, maxHeight: 100, borderRadius: 6, objectFit: 'cover', cursor: 'pointer' }}
        />
      )}
      {preview && <ImagePreviewModal src={preview} onClose={() => setPreview('')} />}
    </div>
  );
}
