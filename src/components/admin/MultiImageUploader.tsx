import { useState, useRef } from 'react';
import { supabase } from '../../utils/supabase';
import type { FocalPositionMap } from '../../utils/types';
import { ImagePreviewModal } from './ImagePreviewModal';
import { ImageCropModal } from './ImageCropModal';

interface MultiImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  folder?: string;
  aspect?: number;
  disableCrop?: boolean;
  positions?: FocalPositionMap;
  onAdjust?: (url: string) => void;
}

export default function MultiImageUploader({
  images,
  onChange,
  folder = 'projects',
  aspect,
  disableCrop = false,
  positions,
  onAdjust,
}: MultiImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState('');
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [cropImageSrc, setCropImageSrc] = useState('');
  const rawFileRef = useRef<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragSourceRef = useRef<number | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (disableCrop) {
      rawFileRef.current = file;
      handleRawUpload(file);
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        setCropImageSrc(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
    
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleRawUpload = async (file: File) => {
    setUploading(true);
    const ext = file.name.split('.').pop() || 'webp';
    const filePath = folder
      ? `${folder}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
      : `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await supabase.storage
      .from('portfolio-assets')
      .upload(filePath, file, { contentType: file.type });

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
  };

  const handleCropComplete = async (croppedBlob: Blob) => {
    setCropImageSrc('');
    setUploading(true);

    const filePath = folder 
      ? `${folder}/${Date.now()}_${Math.random().toString(36).slice(2)}.webp` 
      : `${Date.now()}_${Math.random().toString(36).slice(2)}.webp`;

    const { error } = await supabase.storage
      .from('portfolio-assets')
      .upload(filePath, croppedBlob, { contentType: 'image/webp' });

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
          onChange={handleFileSelect}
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
              onDragStart={(e) => {
                e.stopPropagation();
                dragSourceRef.current = i;
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', String(i));
              }}
              onDragEnter={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setDragOverIdx(i);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onDragLeave={(e) => {
                e.stopPropagation();
                setDragOverIdx(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const from = dragSourceRef.current;
                if (from === null || from === i) return;
                const reordered = [...images];
                const [removed] = reordered.splice(from, 1);
                reordered.splice(i, 0, removed);
                onChange(reordered);
                dragSourceRef.current = null;
                setDragOverIdx(null);
              }}
              onDragEnd={(e) => {
                e.stopPropagation();
                dragSourceRef.current = null;
                setDragOverIdx(null);
              }}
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
                draggable={false}
                onClick={() => setPreview(url)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: positions?.[url] ? `${positions[url].x}% ${positions[url].y}%` : '50% 50%',
                  borderRadius: 6,
                  cursor: 'grab',
                }}
              />
              <div style={{
                position: 'absolute', top: 2, left: 2,
                background: 'rgba(0,0,0,0.55)', color: '#fff',
                width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
                borderRadius: '50%', fontSize: '0.7rem', fontWeight: 600,
                pointerEvents: 'none',
              }}>
                {i + 1}
              </div>
              {onAdjust && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onAdjust(url); }}
                  style={{
                    position: 'absolute', bottom: 2, right: 2,
                    background: 'rgba(0,0,0,0.65)', color: '#fff', border: 'none',
                    padding: '1px 5px', borderRadius: 4,
                    cursor: 'pointer', fontSize: '0.62rem', lineHeight: 1.3,
                  }}
                >
                  Adjust
                </button>
              )}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); removeImage(i); }}
                style={{
                  position: 'absolute', top: -6, right: -6,
                  background: '#ea4656', color: '#fff', border: 'none',
                  width: 20, height: 20, borderRadius: '50%',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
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