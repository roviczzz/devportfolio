import { useEffect, useState } from 'react';
import { supabase } from '../../utils/supabase';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleInfo } from '@fortawesome/free-solid-svg-icons';
import type { About } from '../../utils/types';
import { FadeInUp } from '../../components/admin/Animations';
import { useToast } from '../../components/admin/ToastContext';

export default function AdminAbout() {
  const { showToast } = useToast();
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from('about').select('*').limit(1).then(({ data }) => {
      if (data && data.length > 0) setContent((data[0] as About).content);
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: existing } = await supabase.from('about').select('id').limit(1);
      if (existing && existing.length > 0) {
        await supabase.from('about').update({ content, updated_at: new Date().toISOString() }).eq('id', existing[0].id);
        showToast('About saved', 'success');
      } else {
        await supabase.from('about').insert({ content });
        showToast('About created', 'success');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
    setSaving(false);
  };

  return (
    <div>
      <div className="admin-page-header">
        <h2><FontAwesomeIcon icon={faCircleInfo} style={{color: "#262126", marginRight: 8}} /> About</h2>
      </div>

      <FadeInUp>
        <div className="admin-card">
          <div className="admin-card-body">
            <div style={{ marginBottom: '1rem' }}>
              <label className="admin-label">About Content</label>
              <textarea
                className="admin-textarea"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={12}
                style={{ fontFamily: 'var(--admin-font)', fontSize: '0.9rem', lineHeight: 1.7 }}
              />
            </div>
            <button className="admin-btn admin-btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </FadeInUp>
    </div>
  );
}
