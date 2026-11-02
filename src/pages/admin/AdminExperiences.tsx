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
import { useToast } from '../../hooks/useToast';
import { guardDragStart } from '../../utils/drag';

const emptyForm = { title: '', company: '', start_date: '', end_date: '', description: '', image_url: '' };

const months = [
  { label: 'January', val: '01' },
  { label: 'February', val: '02' },
  { label: 'March', val: '03' },
  { label: 'April', val: '04' },
  { label: 'May', val: '05' },
  { label: 'June', val: '06' },
  { label: 'July', val: '07' },
  { label: 'August', val: '08' },
  { label: 'September', val: '09' },
  { label: 'October', val: '10' },
  { label: 'November', val: '11' },
  { label: 'December', val: '12' },
];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 80 }, (_, i) => String(currentYear - 40 + i));

export default function AdminExperiences() {
  const [items, setItems] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleting, setDeleting] = useState<Experience | null>(null);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const { showToast } = useToast();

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

  const endDrag = () => {
    setDraggedIdx(null);
    setHoveredIdx(null);
  };

  useEffect(() => {
    window.addEventListener('dragend', endDrag);
    return () => window.removeEventListener('dragend', endDrag);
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

  const handleContainerDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedIdx === null || hoveredIdx === null || draggedIdx === hoveredIdx) return endDrag();

    const reordered = [...items];
    const [moved] = reordered.splice(draggedIdx, 1);
    reordered.splice(hoveredIdx, 0, moved);

    setItems(reordered);

    for (let idx = 0; idx < reordered.length; idx++) {
      if (reordered[idx].sort_order !== idx) {
        reordered[idx].sort_order = idx;
        supabase.from('experiences').update({ sort_order: idx }).eq('id', reordered[idx].id).then();
      }
    }
    showToast('Experiences reordered', 'success');

    endDrag();
  };

  const handleContainerDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedIdx === null) return;
    const els = document.querySelectorAll<HTMLElement>('[data-exp-index]');
    let bestIdx = -1;
    let bestDist = Infinity;
    els.forEach((el) => {
      const idx = Number(el.dataset.expIndex);
      if (isNaN(idx)) return;
      const r = el.getBoundingClientRect();
      const mid = r.top + r.height / 2;
      const dist = Math.abs(e.clientY - mid);
      if (dist < bestDist) { bestDist = dist; bestIdx = idx; }
    });
    if (bestIdx >= 0 && bestIdx !== hoveredIdx) {
      setHoveredIdx(bestIdx);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
        image_url: form.image_url || null,
      };
      const { error } = editingId
        ? await supabase.from('experiences').update(payload).eq('id', editingId)
        : await supabase.from('experiences').insert({ ...payload, sort_order: items.reduce((m, w) => Math.max(m, w.sort_order || 0), -1) + 1 });
      if (error) throw error;
      showToast('Experience saved', 'success');
      setAdding(false);
      setEditingId(null);
      setForm(emptyForm);
      reloadItems();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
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
    try {
      const { error } = await supabase.from('experiences').delete().eq('id', id);
      if (error) throw error;
      showToast('Experience deleted', 'success');
      setDeleting(null);
      reloadItems();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const startYear = form.start_date ? form.start_date.split('-')[0] : '';
  const startMonth = form.start_date ? form.start_date.split('-')[1] : '';
  const endYear = form.end_date ? form.end_date.split('-')[0] : '';
  const endMonth = form.end_date ? form.end_date.split('-')[1] : '';

  const handleStartDateChange = (m: string, y: string) => {
    if (!m && !y) setForm({ ...form, start_date: '' });
    else setForm({ ...form, start_date: `${y || String(currentYear)}-${m || '01'}-01` });
  };

  const handleEndDateChange = (m: string, y: string) => {
    if (!m && !y) setForm({ ...form, end_date: '' });
    else setForm({ ...form, end_date: `${y || String(currentYear)}-${m || '01'}-01` });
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
          <label className="admin-label">Start Date</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <select
              value={startMonth}
              onChange={(e) => handleStartDateChange(e.target.value, startYear)}
              className="admin-input"
              style={{ flex: 1, padding: '0.4rem', cursor: 'pointer' }}
            >
              <option value="">Month</option>
              {months.map(m => <option key={m.val} value={m.val}>{m.label}</option>)}
            </select>
            <select
              value={startYear}
              onChange={(e) => handleStartDateChange(startMonth, e.target.value)}
              className="admin-input"
              style={{ flex: 1, padding: '0.4rem', cursor: 'pointer' }}
            >
              <option value="">Year</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <label className="admin-label">End Date</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <select
              value={endMonth}
              onChange={(e) => handleEndDateChange(e.target.value, endYear)}
              className="admin-input"
              style={{ flex: 1, padding: '0.4rem', cursor: 'pointer' }}
            >
              <option value="">Month</option>
              {months.map(m => <option key={m.val} value={m.val}>{m.label}</option>)}
            </select>
            <select
              value={endYear}
              onChange={(e) => handleEndDateChange(endMonth, e.target.value)}
              className="admin-input"
              style={{ flex: 1, padding: '0.4rem', cursor: 'pointer' }}
            >
              <option value="">Year</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Description</label>
        <textarea className="admin-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Image</label>
        <ImageUploader onUpload={(url) => setForm({ ...form, image_url: url })} currentUrl={form.image_url} folder="experiences" aspect={1} />
      </div>
    </>
  );

  return (
    <div>
      <div className="admin-page-header">
        <h2><FontAwesomeIcon icon={faSplotch} style={{color: "#262126", marginRight: 8}} /> Experiences</h2>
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

      {loading ? <LoadingSpinner /> : (
        <div onDragOver={handleContainerDragOver} onDrop={handleContainerDrop}>
          {items.map((item, i) => {
        const ITEM_H = 64;
        const getShift = () => {
          if (draggedIdx === null || hoveredIdx === null) return 0;
          if (i === draggedIdx) return 0;
          if (draggedIdx < hoveredIdx && i > draggedIdx && i <= hoveredIdx) return -ITEM_H;
          if (draggedIdx > hoveredIdx && i >= hoveredIdx && i < draggedIdx) return ITEM_H;
          return 0;
        };
        const shift = getShift();
        const isDragging = i === draggedIdx;
        const isLiveShift = draggedIdx !== null && shift !== 0;

        return (
          <FadeInUp key={item.id} delay={i * 20}>
            <div
              data-exp-index={i}
              style={{
                transform: shift ? `translateY(${shift}px)` : undefined,
                transition: draggedIdx !== null ? 'transform 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)' : undefined,
                ...(isDragging ? { opacity: 0 } : {}),
                ...(isLiveShift ? { position: 'relative' as const, zIndex: 5 } : {}),
              }}
              draggable={editingId === null}
              onDragStart={(e) => {
                if (!guardDragStart(e)) return;
                const row = (e.currentTarget as HTMLElement).querySelector('.admin-item-row') as HTMLElement || e.currentTarget;
                if (e.dataTransfer.setDragImage) {
                  e.dataTransfer.setDragImage(row, 24, 24);
                }
                e.dataTransfer.setData('text/plain', String(i));
                e.dataTransfer.effectAllowed = 'move';
                setTimeout(() => setDraggedIdx(i), 0);
              }}
              onDragOver={(e) => e.preventDefault()}
            >
          <CollapsibleCard
            open={editingId === item.id ? true : undefined}
            info={
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span data-drag-handle style={{ cursor: 'grab', color: '#c7c7cc', fontSize: '0.85rem', flexShrink: 0 }} title="Drag to reorder">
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
        );
      })}
        </div>
      )}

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
