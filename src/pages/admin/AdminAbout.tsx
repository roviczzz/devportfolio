import { useEffect, useState } from 'react';
import { supabase } from '../../utils/supabase';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleInfo } from '@fortawesome/free-solid-svg-icons';
import type { About } from '../../utils/types';
import { FadeInUp } from '../../components/admin/Animations';
import { useToast } from '../../hooks/useToast';
import ImageUploader from '../../components/admin/ImageUploader';

export default function AdminAbout() {
  const { showToast } = useToast();
  const [content, setContent] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [location, setLocation] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [pageTitle, setPageTitle] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from('about').select('*').limit(1).then(({ data }) => {
      if (data && data.length > 0) {
        const aboutData = data[0] as About;
        setContent(aboutData.content || '');
        setAvatarUrl(aboutData.avatar_url || '');
        setLocation(aboutData.location || '');
        setShortDescription(aboutData.short_description || '');
        setPageTitle(aboutData.page_title || '');
      }
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        content,
        avatar_url: avatarUrl,
        location,
        short_description: shortDescription,
        page_title: pageTitle,
        updated_at: new Date().toISOString()
      };
      
      const { data: existing } = await supabase.from('about').select('id').limit(1);
      if (existing && existing.length > 0) {
        await supabase.from('about').update(payload).eq('id', existing[0].id);
        showToast('Profile saved', 'success');
      } else {
        await supabase.from('about').insert(payload);
        showToast('Profile created', 'success');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
    setSaving(false);
  };

  return (
    <div>
      <div className="admin-page-header">
        <h2><FontAwesomeIcon icon={faCircleInfo} style={{color: "#262126", marginRight: 8}} /> Profile & About</h2>
      </div>

      <FadeInUp>
        <div className="admin-card">
          <div className="admin-card-body">
            
            <div style={{ display: 'flex', gap: '2rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 200px' }}>
                <label className="admin-label">Profile Photo (Avatar)</label>
                <ImageUploader 
                  currentUrl={avatarUrl} 
                  onUpload={setAvatarUrl} 
                  folder="profile" 
                  aspect={1}
                />
              </div>
              
              <div style={{ flex: '2 1 300px' }}>
                <div style={{ marginBottom: '1rem' }}>
                  <label className="admin-label">Location</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Cavite, Philippines"
                  />
                </div>
                
                <div style={{ marginBottom: '1rem' }}>
                  <label className="admin-label">Short Description (Subtitle)</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                  />
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label className="admin-label">Page Title</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={pageTitle}
                    onChange={(e) => setPageTitle(e.target.value)}
                  />
                </div>
              </div>
            </div>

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
