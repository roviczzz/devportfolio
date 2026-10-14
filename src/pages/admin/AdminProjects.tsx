import { useEffect, useState, useRef } from 'react';
import { supabase } from '../../utils/supabase';
import TagInput from '../../components/admin/TagInput';
import MultiImageUploader from '../../components/admin/MultiImageUploader';
import type { Project } from '../../utils/types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFolderOpen, faGripVertical } from '@fortawesome/free-solid-svg-icons';
import { SlideDown, FadeInUp } from '../../components/admin/Animations';
import CollapsibleCard from '../../components/admin/CollapsibleCard';
import ConfirmModal from '../../components/admin/ConfirmModal';
import LoadingSpinner from '../../components/admin/LoadingSpinner';
import { useToast } from '../../hooks/useToast';
import { validateProjectUrl } from '../../utils/validations';

export default function AdminProjects() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [role, setRole] = useState('');
  const [desc, setDesc] = useState('');
  const [fullDesc, setFullDesc] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [showWebsite, setShowWebsite] = useState(false);
  const [showSource, setShowSource] = useState(false);
  const [deleting, setDeleting] = useState<Project | null>(null);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const endDrag = () => {
    setDraggedIdx(null);
    setHoveredIdx(null);
  };

  useEffect(() => {
    window.addEventListener('dragend', endDrag);
    return () => window.removeEventListener('dragend', endDrag);
  }, []);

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
        supabase.from('projects').update({ sort_order: idx }).eq('id', reordered[idx].id).then();
      }
    }
    showToast('Projects reordered', 'success');

    endDrag();
  };

  const handleContainerDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedIdx === null) return;
    const els = document.querySelectorAll<HTMLElement>('[data-project-index]');
    let bestIdx = -1;
    let bestDist = Infinity;
    els.forEach((el) => {
      const idx = Number(el.dataset.projectIndex);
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

  useEffect(() => {
    supabase.from('projects').select('*').order('sort_order').then(({ data, error }) => {
      if (error || !data) {
        supabase.from('projects').select('*').order('created_at', { ascending: false }).then(({ data }) => {
          if (data) setItems(data as Project[]);
          setLoading(false);
        });
      } else {
        if (data) setItems(data as Project[]);
        setLoading(false);
      }
    });
  }, []);

  const reloadItems = async () => {
    const { data, error } = await supabase.from('projects').select('*').order('sort_order');
    if (error || !data) {
      const { data } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
      if (data) setItems(data as Project[]);
    } else {
      if (data) setItems(data as Project[]);
    }
  };

  const resetForm = () => {
    setTitle('');
    setRole('');
    setDesc('');
    setFullDesc('');
    setTags([]);
    setImages([]);
    setWebsiteUrl('');
    setSourceUrl('');
    setShowWebsite(false);
    setShowSource(false);
    setEditingId(null);
    setAdding(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (websiteUrl && !validateProjectUrl(websiteUrl)) {
      showToast('Website URL must be a valid https:// URL', 'error');
      return;
    }
    if (sourceUrl && !validateProjectUrl(sourceUrl)) {
      showToast('Source URL must be a valid https:// URL', 'error');
      return;
    }
    try {
      const payload = {
        title,
        role,
        desc,
        fullDesc,
        tags,
        images,
        websiteUrl: websiteUrl || null,
        sourceUrl: sourceUrl || null,
      };
      if (editingId) {
        await supabase.from('projects').update(payload).eq('id', editingId);
        showToast('Project updated', 'success');
      } else {
        const maxOrder = items.reduce((m, w) => Math.max(m, w.sort_order || 0), -1);
        await supabase.from('projects').insert({ ...payload, sort_order: maxOrder + 1 });
        showToast('Project added', 'success');
      }
      resetForm();
      reloadItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const handleEdit = (item: Project) => {
    setTitle(item.title);
    setRole(item.role);
    setDesc(item.desc);
    setFullDesc(item.fullDesc);
    setTags(item.tags);
    setImages(item.images);
    setWebsiteUrl(item.websiteUrl || '');
    setShowWebsite(!!item.websiteUrl);
    setSourceUrl(item.sourceUrl || '');
    setShowSource(!!item.sourceUrl);
    setEditingId(item.id);
  };

  const handleDelete = async (id: string) => {
    try {
      await supabase.from('projects').delete().eq('id', id);
      setDeleting(null);
      showToast('Project deleted', 'success');
      reloadItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const formFields = (
    <>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Title</label>
        <input className="admin-input" value={title} onChange={(e) => setTitle(e.target.value)} required />
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Role</label>
        <input className="admin-input" value={role} onChange={(e) => setRole(e.target.value)} />
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Description</label>
        <textarea className="admin-textarea" value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} />
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Full Description</label>
        <textarea className="admin-textarea" value={fullDesc} onChange={(e) => setFullDesc(e.target.value)} rows={4} />
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Tags</label>
        <TagInput tags={tags} onChange={setTags} />
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Images</label>
        <MultiImageUploader images={images} onChange={setImages} disableCrop />
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        {!showWebsite ? (
          <button type="button" className="admin-btn admin-btn-sm admin-btn-outline" onClick={() => setShowWebsite(true)}>
            + Add Website Link
          </button>
        ) : (
          <div style={{ flex: 1, minWidth: 200 }}>
            <label className="admin-label">Website URL</label>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              <input className="admin-input" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="https://..." />
              <button type="button" className="admin-btn admin-btn-sm admin-btn-danger" onClick={() => { setWebsiteUrl(''); setShowWebsite(false); }}>&times;</button>
            </div>
          </div>
        )}
        {!showSource ? (
          <button type="button" className="admin-btn admin-btn-sm admin-btn-outline" onClick={() => setShowSource(true)}>
            + Add Source Code
          </button>
        ) : (
          <div style={{ flex: 1, minWidth: 200 }}>
            <label className="admin-label">Source URL</label>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              <input className="admin-input" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://..." />
              <button type="button" className="admin-btn admin-btn-sm admin-btn-danger" onClick={() => { setSourceUrl(''); setShowSource(false); }}>&times;</button>
            </div>
          </div>
        )}
      </div>
    </>
  );

  return (
    <div>
      <div className="admin-page-header">
        <h2><FontAwesomeIcon icon={faFolderOpen} style={{color: "#262126", marginRight: 8}} /> Projects</h2>
        <button className="admin-btn admin-btn-primary" onClick={() => { resetForm(); setAdding(true); }}>+ Add</button>
      </div>

      <SlideDown visible={adding}>
        <div className="admin-card" style={{ marginBottom: '1.5rem' }}>
          <div className="admin-card-body">
            <form onSubmit={handleSave}>
              {formFields}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" className="admin-btn admin-btn-primary">Create</button>
                <button type="button" className="admin-btn" onClick={resetForm}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      </SlideDown>

      {loading ? <LoadingSpinner /> : (
        <div onDragOver={handleContainerDragOver} onDrop={handleContainerDrop}>
          {items.map((item, i) => {
        const isEditing = editingId === item.id;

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
              data-project-index={i}
              style={{
                transform: shift ? `translateY(${shift}px)` : undefined,
                transition: draggedIdx !== null ? 'transform 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)' : undefined,
                ...(isDragging ? { opacity: 0 } : {}),
                ...(isLiveShift ? { position: 'relative' as const, zIndex: 5 } : {}),
              }}
              draggable
              onDragStart={(e) => { e.dataTransfer.setData('text/plain', String(i)); e.dataTransfer.effectAllowed = 'move'; setDraggedIdx(i); }}
              onDragOver={(e) => e.preventDefault()}
            >
            <CollapsibleCard
              open={isEditing ? true : undefined}
              info={
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ cursor: 'grab', color: '#c7c7cc', fontSize: '0.85rem', flexShrink: 0 }} title="Drag to reorder">
                    <FontAwesomeIcon icon={faGripVertical} />
                  </span>
                  <div className="admin-item-info">
                    <div className="admin-item-title">{item.title}</div>
                    <div className="admin-item-subtitle">{item.role} &middot; {item.tags?.join(', ')}</div>
                  </div>
                </div>
              }
              actions={
                isEditing ? (
                  <>
                    <button className="admin-btn admin-btn-sm admin-btn-primary" onClick={(e) => { e.stopPropagation(); formRef.current?.requestSubmit(); }}>Update</button>
                    <button className="admin-btn admin-btn-sm" onClick={(e) => { e.stopPropagation(); resetForm(); }}>Cancel</button>
                  </>
                ) : (
                  <>
                    <button className="admin-btn admin-btn-sm" onClick={(e) => { e.stopPropagation(); handleEdit(item); }}>Edit</button>
                    <button className="admin-btn admin-btn-sm admin-btn-danger" onClick={(e) => { e.stopPropagation(); setDeleting(item); }}>Delete</button>
                  </>
                )
              }
              details={
                isEditing ? (
                  <form ref={formRef} onSubmit={handleSave}>
                    {formFields}
                  </form>
                ) : (
                  <div style={{ fontSize: '0.85rem', color: '#555', lineHeight: 1.5 }}>
                    {item.desc && <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{item.desc}</p>}
                    {item.fullDesc && <p style={{ margin: '0.5rem 0 0', whiteSpace: 'pre-wrap', color: '#86868b' }}>{item.fullDesc}</p>}
                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                      {item.websiteUrl && <a href={item.websiteUrl} target="_blank" rel="noreferrer" style={{ color: '#262126', fontSize: '0.8rem' }}>Website &rarr;</a>}
                      {item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer" style={{ color: '#262126', fontSize: '0.8rem' }}>Source Code &rarr;</a>}
                    </div>
                    {item.images && item.images.length > 0 && (
                      <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                        {item.images.map((img, idx) => (
                          <img key={idx} src={img} alt="" style={{ width: 60, height: 45, borderRadius: 4, objectFit: 'cover' }} />
                        ))}
                      </div>
                    )}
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
          message={`Delete project "${deleting.title}"?`}
          onConfirm={() => handleDelete(deleting.id)}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
