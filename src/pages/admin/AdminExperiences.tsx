import { useEffect, useState, useRef } from 'react';
import { supabase } from '../../utils/supabase';
import ImageUploader from '../../components/admin/ImageUploader';
import type { Experience } from '../../utils/types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSplotch, faGripVertical } from '@fortawesome/free-solid-svg-icons';
import { SlideDown, FadeInUp } from '../../components/admin/Animations';
import CollapsibleCard from '../../components/admin/CollapsibleCard';
import ConfirmModal from '../../components/admin/ConfirmModal';
import LoadingSpinner from '../../components/admin/LoadingSpinner';

const emptyForm = { title: '', company: '', start_date: '', end_date: '', description: '', image_url: '' };

export default function AdminExperiences() {
  const [items, setItems] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleting, setDeleting] = useState<Experience | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    supabase.from('experiences').select('*').order('sort_order').then(({ data, error }) => {
      if (error || !data) {
        supabase.from('experiences').select('*').order('start_date', { ascending: false }).then(({ data }) => {
          if (data) setItems(data as Experience[]);
          setLoading(false);
        });
      } else {
        if (data) setItems(data as Experience[]);
        setLoading(false);
      }
    });
  }, []);

  const reloadItems = async () => {
    const { data, error } = await supabase.from('experiences').select('*').order('sort_order');
    if (error || !data) {
      const { data } = await supabase.from('experiences').select('*').order('start_date', { ascending: false });
      if (data) setItems(data as Experience[]);
    } else {
      if (data) setItems(data as Experience[]);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      image_url: form.image_url || null,
    };
    const { error } = editingId
      ? await supabase.from('experiences').update(payload).eq('id', editingId)
      : await supabase.from('experiences').insert({ ...payload, sort_order: items.reduce((m, w) => Math.max(m, w.sort_order || 0), -1) + 1 });
    if (error) {
      console.error('Save error:', error);
      return;
    }
    setAdding(false);
    setEditingId(null);
    setForm(emptyForm);
    reloadItems();
  };

  const handleEdit = (item: Experience) => {
    setForm({
      title: item.title,
      company: item.company || '',
      start_date: item.start_date || '',
      end_date: item.end_date || '',
      description: item.description || '',
      image_url: item.image_url || '',
    });
    setEditingId(item.id);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('experiences').delete().eq('id', id);
    setDeleting(null);
    reloadItems();
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const formFields = (
    <>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Title</label>
        <input className="admin-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Company</label>
        <input className="admin-input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
      </div>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
        <div style={{ flex: 1 }}>
          <label className="admin-label">Start Year</label>
          <input className="admin-input" type="number" min="1900" max="2099" placeholder="e.g. 2024"
            value={form.start_date ? form.start_date.slice(0, 4) : ''}
            onChange={(e) => {
              const year = e.target.value.slice(0, 4);
              setForm({ ...form, start_date: year ? `${year}-01-01` : '' });
            }} />
        </div>
        <div style={{ flex: 1 }}>
          <label className="admin-label">End Year</label>
          <input className="admin-input" type="number" min="1900" max="2099" placeholder="e.g. 2026"
            value={form.end_date ? form.end_date.slice(0, 4) : ''}
            onChange={(e) => {
              const year = e.target.value.slice(0, 4);
              setForm({ ...form, end_date: year ? `${year}-01-01` : '' });
            }} />
        </div>
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Description</label>
        <textarea className="admin-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Image</label>
        <ImageUploader onUpload={(url) => setForm({ ...form, image_url: url })} currentUrl={form.image_url} folder="experiences" />
      </div>
    </>
  );

  return (
    <div>
      <div className="admin-page-header">
        <h2><FontAwesomeIcon icon={faSplotch} style={{color: "#ff2d55", marginRight: 8}} /> Experiences</h2>
        <button className="admin-btn admin-btn-primary" onClick={() => { setAdding(true); setEditingId(null); setForm(emptyForm); }}>+ Add</button>
      </div>

      <SlideDown visible={adding}>
        <div className="admin-card" style={{ marginBottom: '1.5rem' }}>
          <div className="admin-card-body">
            <form onSubmit={handleSave}>
              {formFields}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" className="admin-btn admin-btn-primary">Create</button>
                <button type="button" className="admin-btn" onClick={() => setAdding(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      </SlideDown>

      {loading ? <LoadingSpinner /> : items.map((item, i) => (
        <FadeInUp key={item.id} delay={i * 20}>
          <div
            draggable
            onDragStart={(e) => { e.dataTransfer.setData('text/plain', String(i)); e.dataTransfer.effectAllowed = 'move'; }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={async (e) => {
              e.preventDefault();
              const fromIdxStr = e.dataTransfer.getData('text/plain');
              if (!fromIdxStr && fromIdxStr !== '0') return;
              const fromIdx = Number(fromIdxStr);
              if (fromIdx === i) return;

              const reordered = [...items];
              const [moved] = reordered.splice(fromIdx, 1);
              reordered.splice(i, 0, moved);

              setItems(reordered);
              
              for (let idx = 0; idx < reordered.length; idx++) {
                if (reordered[idx].sort_order !== idx) {
                  reordered[idx].sort_order = idx;
                  supabase.from('experiences').update({ sort_order: idx }).eq('id', reordered[idx].id);
                }
              }
            }}
          >
          <CollapsibleCard
            open={editingId === item.id ? true : undefined}
            info={
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ cursor: 'grab', color: '#c7c7cc', fontSize: '0.85rem', flexShrink: 0 }} title="Drag to reorder">
                  <FontAwesomeIcon icon={faGripVertical} />
                </span>
                {item.image_url && (
                  <img src={item.image_url} alt="" style={{ width: 36, height: 36, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }} />
                )}
                <div className="admin-item-info">
                  <div className="admin-item-title">{item.title}</div>
                  <div className="admin-item-subtitle">
                    {item.company && <span>{item.company}</span>}
                    {item.start_date && <span> &middot; {item.start_date?.slice(0, 4)}{item.end_date ? ` - ${item.end_date.slice(0, 4)}` : ''}</span>}
                  </div>
                </div>
              </div>
            }
            actions={
              editingId === item.id ? (
                <>
                  <button className="admin-btn admin-btn-sm admin-btn-primary" onClick={(e) => { e.stopPropagation(); formRef.current?.requestSubmit(); }}>Update</button>
                  <button className="admin-btn admin-btn-sm" onClick={(e) => { e.stopPropagation(); cancelEdit(); }}>Cancel</button>
                </>
              ) : (
                <>
                  <button className="admin-btn admin-btn-sm" onClick={(e) => { e.stopPropagation(); handleEdit(item); }}>Edit</button>
                  <button className="admin-btn admin-btn-sm admin-btn-danger" onClick={(e) => { e.stopPropagation(); setDeleting(item); }}>Delete</button>
                </>
              )
            }
            details={
              editingId === item.id ? (
                <form ref={formRef} onSubmit={handleSave}>
                  {formFields}
                </form>
              ) : (
                <div style={{ fontSize: '0.85rem', color: '#555', lineHeight: 1.5 }}>
                  {item.description && <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{item.description}</p>}
                  <div style={{ display: 'flex', gap: '1rem', marginTop: item.description ? '0.5rem' : 0, fontSize: '0.8rem', color: '#86868b' }}>
                    {item.start_date && <span>Start: {item.start_date}</span>}
                    {item.end_date && <span>End: {item.end_date}</span>}
                  </div>
                </div>
              )
            }
          />
          </div>
        </FadeInUp>
      ))}

      {deleting && (
        <ConfirmModal
          message={`Delete experience "${deleting.title}"?`}
          onConfirm={() => handleDelete(deleting.id)}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
