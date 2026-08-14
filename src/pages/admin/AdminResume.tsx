import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../../utils/supabase';
import type { Resume } from '../../utils/types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilePdf } from '@fortawesome/free-solid-svg-icons';
import LoadingSpinner from '../../components/admin/LoadingSpinner';
import { useToast } from '../../hooks/useToast';

const STORAGE_BUCKET = 'portfolio-assets';
const RESUME_FOLDER = 'resume';
const TABLE = 'resume';

export default function AdminResume() {
  const { showToast } = useToast();
  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const fetchResume = useCallback(async () => {
    const { data, error } = await supabase.from(TABLE).select('*').limit(1).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Resume | null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchResume()
      .then((data) => {
        if (!cancelled && data) setResume(data);
      })
      .catch((err) => {
        if (!cancelled) showToast(err instanceof Error ? 'Failed to load resume: ' + err.message : 'Failed to load resume', 'error');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [fetchResume, showToast]);

  const loadResume = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchResume();
      if (data) setResume(data);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load resume', 'error');
    }
    setLoading(false);
  }, [fetchResume, showToast]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      showToast('Only PDF files are allowed.', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast('File must be under 10MB.', 'error');
      return;
    }

    setUploading(true);

    try {
      const filePath = `${RESUME_FOLDER}/${file.name}`;

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        showToast('Upload failed: ' + uploadError.message, 'error');
        setUploading(false);
        return;
      }

      const { data: urlData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(filePath);

      const publicUrl = urlData?.publicUrl;
      if (!publicUrl) {
        showToast('Failed to get public URL.', 'error');
        setUploading(false);
        return;
      }

      if (resume) {
        const oldPath = resume.url.split(`${STORAGE_BUCKET}/`)[1]?.split('?')[0];
        const { error: dbError } = await supabase.from(TABLE).update({ url: publicUrl, updated_at: new Date().toISOString() }).eq('id', resume.id);
        if (dbError) {
          showToast('Database update failed: ' + dbError.message, 'error');
          setUploading(false);
          return;
        }
        if (oldPath) {
          await supabase.storage.from(STORAGE_BUCKET).remove([oldPath]).catch(() => {});
        }
      } else {
        const { error: dbError } = await supabase.from(TABLE).insert({ url: publicUrl });
        if (dbError) {
          showToast('Database insert failed: ' + dbError.message, 'error');
          setUploading(false);
          return;
        }
      }

      setLoading(true);
      await loadResume();
      showToast('Resume uploaded successfully.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    }
    setUploading(false);
  };

  const handleRemove = async () => {
    if (!resume) return;
    try {
      const oldPath = resume.url.split(`${STORAGE_BUCKET}/`)[1]?.split('?')[0];
      const { error } = await supabase.from(TABLE).delete().eq('id', resume.id);
      if (error) {
        showToast('Delete failed: ' + error.message, 'error');
        return;
      }
      if (oldPath) {
        await supabase.storage.from(STORAGE_BUCKET).remove([oldPath]).catch(() => {});
      }
      setResume(null);
      showToast('Resume removed.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  };

  return (
    <div>
      <div className="admin-page-header">
        <h2><FontAwesomeIcon icon={faFilePdf} style={{ color: '#262126', marginRight: 8 }} /> Resume</h2>
      </div>


      <div className="admin-card">
        <div className="admin-card-body">
          {loading ? (
            <LoadingSpinner />
          ) : (
            <>
              {resume ? (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', padding: '0.75rem', background: 'rgba(120,120,128,0.06)', borderRadius: 8 }}>
                    <FontAwesomeIcon icon={faFilePdf} style={{ fontSize: '1.5rem', color: '#262126' }} />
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
