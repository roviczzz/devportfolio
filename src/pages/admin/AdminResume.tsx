import { useEffect, useState } from 'react';
import { supabase } from '../../utils/supabase';
import type { Resume } from '../../utils/types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilePdf } from '@fortawesome/free-solid-svg-icons';
import LoadingSpinner from '../../components/admin/LoadingSpinner';

const STORAGE_BUCKET = 'portfolio-assets';
const RESUME_FOLDER = 'resume';
const TABLE = 'resume';

export default function AdminResume() {
  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    loadResume();
  }, []);

  const loadResume = async () => {
    setLoading(true);
    const { data, error } = await supabase.from(TABLE).select('*').limit(1).maybeSingle();
    if (error) {
      showMsg('Failed to load resume: ' + error.message, 'error');
    } else if (data) {
      setResume(data as Resume);
    }
    setLoading(false);
  };

  const showMsg = (text: string, type: 'success' | 'error') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      showMsg('Only PDF files are allowed.', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showMsg('File must be under 10MB.', 'error');
      return;
    }

    setUploading(true);
    setMessage(null);

    const filePath = `${RESUME_FOLDER}/${file.name}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      showMsg('Upload failed: ' + uploadError.message, 'error');
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath);

    const publicUrl = urlData?.publicUrl;
    if (!publicUrl) {
      showMsg('Failed to get public URL.', 'error');
      setUploading(false);
      return;
    }

    if (resume) {
      const oldPath = resume.url.split(`${STORAGE_BUCKET}/`)[1]?.split('?')[0];
      const { error: dbError } = await supabase.from(TABLE).update({ url: publicUrl, updated_at: new Date().toISOString() }).eq('id', resume.id);
      if (dbError) {
        showMsg('Database update failed: ' + dbError.message, 'error');
        setUploading(false);
        return;
      }
      if (oldPath) {
        await supabase.storage.from(STORAGE_BUCKET).remove([oldPath]).catch(() => {});
      }
    } else {
      const { error: dbError } = await supabase.from(TABLE).insert({ url: publicUrl });
      if (dbError) {
        showMsg('Database insert failed: ' + dbError.message, 'error');
        setUploading(false);
        return;
      }
    }

    await loadResume();
    setUploading(false);
    showMsg('Resume uploaded successfully.', 'success');
  };

  const handleRemove = async () => {
    if (!resume) return;
    const oldPath = resume.url.split(`${STORAGE_BUCKET}/`)[1]?.split('?')[0];
    await supabase.from(TABLE).delete().eq('id', resume.id);
    if (oldPath) {
      await supabase.storage.from(STORAGE_BUCKET).remove([oldPath]).catch(() => {});
    }
    setResume(null);
    showMsg('Resume removed.', 'success');
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  };

  return (
    <div>
      <div className="admin-page-header">
        <h2><FontAwesomeIcon icon={faFilePdf} style={{ color: '#ff2d55', marginRight: 8 }} /> Resume</h2>
      </div>

      {message && (
        <div className={`admin-message ${message.type === 'error' ? 'admin-message-error' : 'admin-message-success'}`}
          style={{ padding: '10px 14px', borderRadius: 8, marginBottom: '1rem', fontSize: '0.85rem', background: message.type === 'error' ? 'rgba(255,45,85,0.08)' : 'rgba(48,209,88,0.08)', color: message.type === 'error' ? '#d32f2f' : '#2e7d32' }}>
          {message.text}
        </div>
      )}

      <div className="admin-card">
        <div className="admin-card-body">
          {loading ? (
            <LoadingSpinner />
          ) : (
            <>
              {resume ? (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', padding: '0.75rem', background: 'rgba(120,120,128,0.06)', borderRadius: 8 }}>
                    <FontAwesomeIcon icon={faFilePdf} style={{ fontSize: '1.5rem', color: '#ff2d55' }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{resume.url.split('/').pop()?.split('?')[0] || 'Resume'}</div>
                      <div style={{ fontSize: '0.75rem', color: '#86868b' }}>Last updated: {formatDate(resume.updated_at)}</div>
                    </div>
                    <a href={resume.url} target="_blank" rel="noreferrer" className="admin-btn admin-btn-sm">View</a>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <label className="admin-btn admin-btn-primary" style={{ cursor: 'pointer', display: 'inline-flex' }}>
                      {uploading ? 'Uploading...' : 'Replace PDF'}
                      <input type="file" accept=".pdf,application/pdf" onChange={handleUpload} style={{ display: 'none' }} disabled={uploading} />
                    </label>
                    <button className="admin-btn admin-btn-danger" onClick={handleRemove} disabled={uploading}>Remove</button>
                  </div>
                </div>
              ) : (
                <div>
                  <p style={{ color: '#86868b', fontSize: '0.85rem', marginBottom: '1rem' }}>
                    No resume uploaded yet. Upload a PDF file to display on your portfolio.
                  </p>
                  <label className="admin-btn admin-btn-primary" style={{ cursor: 'pointer', display: 'inline-flex' }}>
                    {uploading ? 'Uploading...' : 'Upload PDF'}
                    <input type="file" accept=".pdf,application/pdf" onChange={handleUpload} style={{ display: 'none' }} disabled={uploading} />
                  </label>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
