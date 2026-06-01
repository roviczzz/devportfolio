import { useEffect, useState, useRef } from 'react';
import { supabase } from '../../utils/supabase';
import ImageUploader from '../../components/admin/ImageUploader';
import type { TechStackItem } from '../../utils/types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCode } from '@fortawesome/free-solid-svg-icons';
import { SlideDown, FadeInUp } from '../../components/admin/Animations';
import CollapsibleCard from '../../components/admin/CollapsibleCard';
import ConfirmModal from '../../components/admin/ConfirmModal';
import LoadingSpinner from '../../components/admin/LoadingSpinner';

const emptyForm = { name: '', category: '', icon_url: '' };

export default function AdminTechStack() {
  const [items, setItems] = useState<TechStackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleting, setDeleting] = useState<TechStackItem | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    supabase.from('tech_stack').select('*').order('category').order('name').then(({ data }) => {
      if (data) setItems(data as TechStackItem[]);
      setLoading(false);
    });
  }, []);

  const reloadItems = async () => {
    const { data } = await supabase.from('tech_stack').select('*').order('category').order('name');
    if (data) setItems(data as TechStackItem[]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await supabase.from('tech_stack').update(form).eq('id', editingId);
    } else {
      await supabase.from('tech_stack').insert(form);
    }
    setAdding(false);
    setEditingId(null);
    setForm(emptyForm);
    reloadItems();
  };

  const handleEdit = (item: TechStackItem) => {
    setForm({ name: item.name, category: item.category || '', icon_url: item.icon_url || '' });
    setEditingId(item.id);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('tech_stack').delete().eq('id', id);
    setDeleting(null);
    reloadItems();
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const grouped = items.reduce<Record<string, TechStackItem[]>>((acc, item) => {
    const cat = item.category || 'Uncategorized';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  const categoryOrder = Object.keys(grouped).sort();

  const formFields = (
    <>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Name</label>
        <input className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Category</label>
        <input className="admin-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Frontend, Backend, DevOps" list="category-suggestions" />
        <datalist id="category-suggestions">
          {categoryOrder.map(cat => (
            <option key={cat} value={cat} />
          ))}
        </datalist>
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Icon</label>
        <ImageUploader onUpload={(url) => setForm({ ...form, icon_url: url })} currentUrl={form.icon_url} />
      </div>
    </>
  );

  return (
    <div>
      <div className="admin-page-header">
        <h2><FontAwesomeIcon icon={faCode} style={{color: "#ff2d55", marginRight: 8}} /> Tech Stack</h2>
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

      {loading ? <LoadingSpinner /> : categoryOrder.map(cat => (
        <div key={cat} style={{ marginBottom: '1.5rem' }}>
          <h3 className="admin-category-header">{cat}</h3>
          {grouped[cat].map((item, i) => (
            <FadeInUp key={item.id} delay={i * 20}>
              <CollapsibleCard
                open={editingId === item.id ? true : undefined}
                info={
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    {item.icon_url && (
                      <img src={item.icon_url} alt="" style={{ width: 24, height: 24, borderRadius: 4, flexShrink: 0 }} />
                    )}
                    <div className="admin-item-info">
                      <div className="admin-item-title">{item.name}</div>
                      <div className="admin-item-subtitle">{item.category}</div>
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
                    <div style={{ fontSize: '0.85rem', color: '#555' }}>
                      {item.icon_url && (
                        <div style={{ marginTop: '0.25rem' }}>
                          <img src={item.icon_url} alt="" style={{ maxWidth: 60, maxHeight: 60, borderRadius: 6 }} />
                        </div>
                      )}
                    </div>
                  )
                }
              />
            </FadeInUp>
          ))}
        </div>
      ))}

      {deleting && (
        <ConfirmModal
          message={`Delete tech "${deleting.name}"?`}
          onConfirm={() => handleDelete(deleting.id)}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
