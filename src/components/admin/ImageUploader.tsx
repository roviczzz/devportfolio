import { useState, useRef } from 'react';
import { supabase } from '../../utils/supabase';
import { ImagePreviewModal } from './ImagePreviewModal';
import { ImageCropModal } from './ImageCropModal';

interface ImageUploaderProps {
  onUpload: (url: string) => void;
  currentUrl?: string;
  folder?: string;
  aspect?: number;
}

export default function ImageUploader({ onUpload, currentUrl, folder = '', aspect }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState('');
  const [cropImageSrc, setCropImageSrc] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setCropImageSrc(reader.result as string);
    };
    reader.readAsDataURL(file);
    
    // reset input so the same file can be selected again
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleCropComplete = async (croppedBlob: Blob) => {
    setCropImageSrc('');
    setUploading(true);

    const filePath = folder 
      ? `${folder}/${Date.now()}_${Math.random().toString(36).slice(2)}.jpeg` 
      : `${Date.now()}_${Math.random().toString(36).slice(2)}.jpeg`;

    const { error } = await supabase.storage
      .from('portfolio-assets')
      .upload(filePath, croppedBlob, { contentType: 'image/jpeg' });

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
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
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
      {cropImageSrc && (
        <ImageCropModal 
          imageSrc={cropImageSrc} 
          onCropComplete={handleCropComplete} 
          onCancel={() => setCropImageSrc('')} 
          aspect={aspect}
        />
      )}
    </div>
  );
}
