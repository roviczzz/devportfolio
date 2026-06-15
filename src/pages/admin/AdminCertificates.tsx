import { useEffect, useState, useRef } from 'react';
import { supabase } from '../../utils/supabase';
import ImageUploader from '../../components/admin/ImageUploader';
import type { Certificate } from '../../utils/types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCertificate, faGripVertical } from '@fortawesome/free-solid-svg-icons';
import { SlideDown, FadeInUp } from '../../components/admin/Animations';
import CollapsibleCard from '../../components/admin/CollapsibleCard';
import ConfirmModal from '../../components/admin/ConfirmModal';
import LoadingSpinner from '../../components/admin/LoadingSpinner';

const emptyForm = { name: '', issuer: '', date_issued: '', url: '', image_url: '' };

const MONTHS = [
  { value: '01', label: 'January' },
  { value: '02', label: 'February' },
  { value: '03', label: 'March' },
  { value: '04', label: 'April' },
  { value: '05', label: 'May' },
  { value: '06', label: 'June' },
  { value: '07', label: 'July' },
  { value: '08', label: 'August' },
  { value: '09', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' }
];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 50 }, (_, i) => (currentYear - i).toString());

export default function AdminCertificates() {
  const [items, setItems] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleting, setDeleting] = useState<Certificate | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    supabase.from('certificates').select('*').order('sort_order').then(({ data, error }) => {
      if (error || !data) {
        supabase.from('certificates').select('*').order('date_issued', { ascending: false }).then(({ data }) => {
          if (data) setItems(data as Certificate[]);
          setLoading(false);
        });
      } else {
        if (data) setItems(data as Certificate[]);
        setLoading(false);
      }
    });
  }, []);

  const reloadItems = async () => {
    const { data, error } = await supabase.from('certificates').select('*').order('sort_order');
    if (error || !data) {
      const { data } = await supabase.from('certificates').select('*').order('date_issued', { ascending: false });
      if (data) setItems(data as Certificate[]);
    } else {
      if (data) setItems(data as Certificate[]);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      date_issued: form.date_issued ? `${form.date_issued}-01` : null,
    };
    if (editingId) {
      await supabase.from('certificates').update(payload).eq('id', editingId);
    } else {
      const maxOrder = items.reduce((m, w) => Math.max(m, w.sort_order || 0), -1);
      await supabase.from('certificates').insert({ ...payload, sort_order: maxOrder + 1 });
    }
    setAdding(false);
    setEditingId(null);
    setForm(emptyForm);
    reloadItems();
  };

  const handleEdit = (item: Certificate) => {
    setForm({
      name: item.name,
      issuer: item.issuer || '',
      date_issued: item.date_issued ? item.date_issued.slice(0, 7) : '',
      url: item.url || '',
      image_url: item.image_url || '',
    });
    setEditingId(item.id);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('certificates').delete().eq('id', id);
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
        <label className="admin-label">Name</label>
        <input className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Issuer</label>
        <input className="admin-input" value={form.issuer} onChange={(e) => setForm({ ...form, issuer: e.target.value })} />
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Date Issued</label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <select
            className="admin-input"
            value={form.date_issued ? form.date_issued.split('-')[1] : ''}
            onChange={(e) => {
              const m = e.target.value;
              const y = form.date_issued ? form.date_issued.split('-')[0] : '';
              if (!m && !y) setForm({ ...form, date_issued: '' });
              else setForm({ ...form, date_issued: `${y || currentYear}-${m || '01'}` });
            }}
          >
            <option value="">Month</option>
            {MONTHS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
          <select
            className="admin-input"
            value={form.date_issued ? form.date_issued.split('-')[0] : ''}
            onChange={(e) => {
              const y = e.target.value;
              const m = form.date_issued ? form.date_issued.split('-')[1] : '';
              if (!m && !y) setForm({ ...form, date_issued: '' });
              else setForm({ ...form, date_issued: `${y || currentYear}-${m || '01'}` });
            }}
          >
            <option value="">Year</option>
            {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Credential URL</label>
        <input className="admin-input" type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Image</label>
        <ImageUploader onUpload={(url) => setForm({ ...form, image_url: url })} currentUrl={form.image_url} />
      </div>
    </>
  );

  return (
    <div>
      <div className="admin-page-header">
        <h2><FontAwesomeIcon icon={faCertificate} style={{color: "#ff2d55", marginRight: 8}} /> Certificates</h2>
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
                  supabase.from('certificates').update({ sort_order: idx }).eq('id', reordered[idx].id);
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
                  <div className="admin-item-title">{item.name}</div>
                  <div className="admin-item-subtitle">{item.issuer}</div>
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
                  {item.issuer && <p style={{ margin: 0 }}>Issuer: {item.issuer}</p>}
                  {item.date_issued && <p style={{ margin: '0.25rem 0 0' }}>Date: {new Date(item.date_issued + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}</p>}
                  {item.url && <p style={{ margin: '0.25rem 0 0' }}><a href={item.url} target="_blank" rel="noreferrer" style={{ color: '#ff2d55' }}>Credential URL &rarr;</a></p>}
                </div>
              )
            }
          />
          </div>
        </FadeInUp>
      ))}

      {deleting && (
        <ConfirmModal
          message={`Delete certificate "${deleting.name}"?`}
          onConfirm={() => handleDelete(deleting.id)}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
