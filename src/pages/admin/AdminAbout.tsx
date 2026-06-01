import { useEffect, useState } from 'react';
import { supabase } from '../../utils/supabase';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleInfo } from '@fortawesome/free-solid-svg-icons';
import type { About } from '../../utils/types';
import { FadeInUp } from '../../components/admin/Animations';

export default function AdminAbout() {
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from('about').select('*').limit(1).then(({ data }) => {
      if (data && data.length > 0) setContent((data[0] as About).content);
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const { data: existing } = await supabase.from('about').select('id').limit(1);
    if (existing && existing.length > 0) {
      await supabase.from('about').update({ content, updated_at: new Date().toISOString() }).eq('id', existing[0].id);
    } else {
      await supabase.from('about').insert({ content });
    }
    setSaving(false);
  };

  return (
    <div>
      <div className="admin-page-header">
        <h2><FontAwesomeIcon icon={faCircleInfo} style={{color: "#ff2d55", marginRight: 8}} /> About</h2>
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
                style={{ fontFamily: 'var(--admin-font-mono)', fontSize: '0.85rem', lineHeight: 1.6 }}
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
