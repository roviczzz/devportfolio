import { useEffect, useState, useRef } from 'react';
import { useToast } from '../../hooks/useToast';
import { supabase } from '../../utils/supabase';
import { guardDragStart } from '../../utils/drag';
import { shouldShowWidgetLabel, prunePositions } from '../../utils/widgets';
import type { FocalPositionMap, Widget } from '../../utils/types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGripVertical, faEye, faXmark } from '@fortawesome/free-solid-svg-icons';
import { SlideDown, FadeInUp } from '../../components/admin/Animations';
import { useSpring, a } from 'react-spring';
import CollapsibleCard from '../../components/admin/CollapsibleCard';
import ConfirmModal from '../../components/admin/ConfirmModal';
import LoadingSpinner from '../../components/admin/LoadingSpinner';
import MultiImageUploader from '../../components/admin/MultiImageUploader';
import PhotoPositionModal from '../../components/admin/PhotoPositionModal';
import DeskCarousel from '../../components/DeskCarousel';
import WidgetCarousel from '../../components/WidgetCarousel';
import PhotoCarousel from '../../components/PhotoCarousel';
import GithubContributions from '../../components/GithubContributions';
import ContactLinksWidget from '../../components/ContactLinksWidget';

export default function AdminWidgets() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Widget[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const previewSpring = useSpring({
    transform: showPreview ? 'translateX(0)' : 'translateX(100%)',
    opacity: showPreview ? 1 : 0,
    config: { tension: 280, friction: 28 },
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState('');
  const [formConfig, setFormConfig] = useState<Record<string, unknown>>({});
  const [deleting, setDeleting] = useState<Widget | null>(null);
  const [posModal, setPosModal] = useState<{
    url: string;
    configKey: 'galleryPositions' | 'photoPositions';
    aspectWidth: number;
    aspectHeight: number;
  } | null>(null);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    supabase.from('widgets').select('*').order('sort_order').then(({ data }) => {
      if (data) setItems(data as Widget[]);
      setLoading(false);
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
    const { data } = await supabase.from('widgets').select('*').order('sort_order');
    if (data) setItems(data as Widget[]);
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
        supabase.from('widgets').update({ sort_order: idx }).eq('id', reordered[idx].id).then();
      }
    }
    showToast('Widgets reordered', 'success');

    endDrag();
  };

  const handleContainerDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedIdx === null) return;
    const els = document.querySelectorAll<HTMLElement>('[data-widget-index]');
    let bestIdx = -1;
    let bestDist = Infinity;
    els.forEach((el) => {
      const idx = Number(el.dataset.widgetIndex);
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
    const payload = { name: formName, type: formType, config: formConfig };
    try {
      if (editingId) {
        await supabase.from('widgets').update(payload).eq('id', editingId);
      } else {
        const maxOrder = items.reduce((m, w) => Math.max(m, w.sort_order || 0), -1);
        await supabase.from('widgets').insert({ ...payload, sort_order: maxOrder + 1 });
      }
      showToast(`Widget ${editingId ? 'updated' : 'created'} successfully`, 'success');
      setAdding(false);
      setEditingId(null);
      resetForm();
      reloadItems();
    } catch {
      showToast('Failed to save widget', 'error');
    }
  };

  const handleEdit = (item: Widget) => {
    setFormName(item.name);
    setFormType(item.type);
    setFormConfig(item.config ?? {});
    setEditingId(item.id);
  };

  const handleDelete = async (id: string) => {
    try {
      await supabase.from('widgets').delete().eq('id', id);
      showToast('Widget deleted successfully', 'success');
      setDeleting(null);
      reloadItems();
    } catch {
      showToast('Failed to delete widget', 'error');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    resetForm();
  };

  const resetForm = () => {
    setFormName('');
    setFormType('');
    setFormConfig({});
  };

  const toggleEnabled = async (item: Widget) => {
    try {
      await supabase.from('widgets').update({ is_enabled: !item.is_enabled }).eq('id', item.id);
      reloadItems();
    } catch {
      showToast('Failed to toggle widget', 'error');
    }
  };

  const toggleLabel = async (item: Widget) => {
    try {
      const nextConfig = { ...(item.config ?? {}), showLabel: !shouldShowWidgetLabel(item) };
      const res = await supabase.from('widgets').update({ config: nextConfig }).eq('id', item.id);
      if (res?.error) throw res.error;
      reloadItems();
    } catch {
      showToast('Failed to toggle widget label', 'error');
    }
  };

  const updateCfg = (key: string, value: unknown) => {
    setFormConfig((prev) => ({ ...prev, [key]: value }));
  };

  const cfgTypeFields = () => {
    if (formType === 'desk') {
      const images = (formConfig.images as string[]) || [];
      const autoAdvance = (formConfig.autoAdvance as number) || 15000;
      return (
        <>
          <div style={{ marginBottom: '1rem' }}>
            <label className="admin-label">Desk Images</label>
            <MultiImageUploader
              images={images}
              onChange={(urls) => updateCfg('images', urls)}
              folder="desk"
              aspect={1}
            />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label className="admin-label">Auto-advance (ms)</label>
            <input className="admin-input" type="number" value={autoAdvance}
              onChange={(e) => updateCfg('autoAdvance', Number(e.target.value))} />
          </div>
        </>
      );
    }
    if (formType === 'interactives') {
      const slides = (formConfig.slides as string[]) || ['typing-test', 'sliding-puzzle', 'shuffle-gallery'];
      const gallery = (formConfig.gallery as string[]) || [];
      const galleryPositions = (formConfig.galleryPositions as FocalPositionMap | undefined) ?? {};
      const allSlides = ['typing-test', 'sliding-puzzle', 'shuffle-gallery'];
      return (
        <>
          <div style={{ marginBottom: '1rem' }}>
            <label className="admin-label">Gallery Images</label>
            <MultiImageUploader
              images={gallery}
              onChange={(urls) =>
                setFormConfig((prev) => ({
                  ...prev,
                  gallery: urls,
                  galleryPositions: prunePositions(urls, prev.galleryPositions as FocalPositionMap | undefined),
                }))
              }
              folder="gallery"
              aspect={2 / 3}
              positions={galleryPositions}
              onAdjust={(url) => setPosModal({ url, configKey: 'galleryPositions', aspectWidth: 1, aspectHeight: 1 })}
            />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label className="admin-label">Slides</label>
            {allSlides.map(s => (
              <label key={s} style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, fontSize: '0.85rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={slides.includes(s)}
                  onChange={(e) => {
                    const next = e.target.checked
                      ? [...slides, s]
                      : slides.filter(x => x !== s);
                    updateCfg('slides', next);
                  }}
                />
                {s}
              </label>
            ))}
          </div>
        </>
      );
    }
    if (formType === 'photo') {
      const photos = (formConfig.photos as string[]) || [];
      const photoPositions = (formConfig.photoPositions as FocalPositionMap | undefined) ?? {};
      const intervalMs = (formConfig.interval as number) || 300000;
      const intervalUnit = (formConfig.intervalUnit as string) || (intervalMs >= 60000 ? 'minutes' : 'seconds');
      const displayValue = intervalUnit === 'minutes' ? intervalMs / 60000 : intervalMs / 1000;
      return (
        <>
          <div style={{ marginBottom: '1rem' }}>
            <label className="admin-label">Photos</label>
            <MultiImageUploader
              images={photos}
              onChange={(urls) =>
                setFormConfig((prev) => ({
                  ...prev,
                  photos: urls,
                  photoPositions: prunePositions(urls, prev.photoPositions as FocalPositionMap | undefined),
                }))
              }
              folder="photo-self"
              aspect={1}
              positions={photoPositions}
              onAdjust={(url) => setPosModal({ url, configKey: 'photoPositions', aspectWidth: 280, aspectHeight: 190 })}
            />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label className="admin-label">Interval</label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input className="admin-input" type="number" value={displayValue}
                min={1}
                style={{ width: 100 }}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  updateCfg('interval', intervalUnit === 'minutes' ? val * 60000 : val * 1000);
                }}
              />
              <select className="admin-input" value={intervalUnit}
                style={{ width: 100 }}
                onChange={(e) => {
                  const newUnit = e.target.value;
                  updateCfg('intervalUnit', newUnit);
                }}
              >
                <option value="seconds">seconds</option>
                <option value="minutes">minutes</option>
              </select>
            </div>
          </div>
        </>
      );
    }
    if (formType === 'contact') {
      const email = (formConfig.email as string) || '';
      return (
        <div style={{ marginBottom: '1rem' }}>
          <label className="admin-label">Contact Email</label>
          <input
            className="admin-input"
            type="email"
            value={email}
            placeholder="rovic.rodriguez@proton.me"
            onChange={(e) => updateCfg('email', e.target.value)}
          />
        </div>
      );
    }
    return null;
  };

  const formFields = (
    <>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Name</label>
        <input className="admin-input" value={formName} onChange={(e) => setFormName(e.target.value)} required />
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Type</label>
        <select className="admin-input" value={formType} onChange={(e) => { setFormType(e.target.value); setFormConfig({}); }}>
          <option value="">-- select type --</option>
          <option value="contact">Contact &amp; Resume</option>
          <option value="desk">Desk</option>
          <option value="interactives">Interactables</option>
          <option value="photo">Photo Gallery</option>
          <option value="github">GitHub Contributions</option>
        </select>
      </div>
      {formType && cfgTypeFields()}
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={formConfig.showLabel !== false}
            onChange={(e) => updateCfg('showLabel', e.target.checked)}
          />
          Show label
        </label>
      </div>
    </>
  );

  return (
    <div>
      <div className="admin-page-header">
        <h2><FontAwesomeIcon icon={faGripVertical} style={{color: "#262126", marginRight: 8}} /> Widgets</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button className="admin-btn admin-btn-sm" onClick={() => setShowPreview(!showPreview)}>
            <FontAwesomeIcon icon={faEye} style={{ marginRight: 4 }} /> Preview
          </button>
          <button className="admin-btn admin-btn-primary" onClick={() => { setAdding(true); setEditingId(null); resetForm(); }}>+ Add</button>
        </div>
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
              data-widget-index={i}
              style={{
                transform: shift ? `translateY(${shift}px)` : undefined,
                transition: draggedIdx !== null ? 'transform 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)' : undefined,
                ...(isDragging ? { opacity: 0 } : {}),
                ...(isLiveShift ? { position: 'relative' as const, zIndex: 5 } : {}),
              }}
              draggable={!isEditing && editingId === null}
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
              open={isEditing ? true : undefined}
              info={
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span data-drag-handle style={{ cursor: 'grab', color: '#c7c7cc', fontSize: '0.85rem', flexShrink: 0 }} title="Drag to reorder">
                    <FontAwesomeIcon icon={faGripVertical} />
                  </span>
                  <div className="admin-item-info">
                    <div className="admin-item-title">
                      {item.name}
                      <span
                        onClick={(e) => { e.stopPropagation(); toggleEnabled(item); }}
                        style={{
                          display: 'inline-flex', alignItems: 'center', marginLeft: 8,
                          fontSize: '0.7rem', cursor: 'pointer', gap: 4,
                          color: item.is_enabled ? '#30d158' : '#86868b',
                        }}
                      >
                        <span style={{
                          width: 8, height: 8, borderRadius: '50%',
                          background: item.is_enabled ? '#30d158' : '#86868b',
                          display: 'inline-block',
                        }} />
                        {item.is_enabled ? 'Enabled' : 'Disabled'}
                      </span>
                      {(() => {
                        const labelVisible = shouldShowWidgetLabel(item);
                        return (
                          <span
                            onClick={(e) => { e.stopPropagation(); toggleLabel(item); }}
                            style={{
                              display: 'inline-flex', alignItems: 'center', marginLeft: 8,
                              fontSize: '0.7rem', cursor: 'pointer', gap: 4,
                              color: labelVisible ? '#007aff' : '#86868b',
                            }}
                          >
                            <span style={{
                              width: 8, height: 8, borderRadius: '50%',
                              background: labelVisible ? '#007aff' : '#86868b',
                              display: 'inline-block',
                            }} />
                            {labelVisible ? 'Label On' : 'Label Off'}
                          </span>
                        );
                      })()}
                    </div>
                    <div className="admin-item-subtitle">{item.type}</div>
                  </div>
                </div>
              }
              actions={
                isEditing ? (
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
                isEditing ? (
                  <form ref={formRef} onSubmit={handleSave}>
                    {formFields}
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button type="submit" className="admin-btn admin-btn-primary">Update</button>
                    </div>
                  </form>
                ) : (
                  <div style={{ fontSize: '0.85rem', color: '#555' }}>
                    <p style={{ margin: 0 }}>Type: {item.type}</p>
                    <p style={{ margin: '0.25rem 0 0' }}>Order: {item.sort_order}</p>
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

      {posModal && (() => {
        const map = (formConfig[posModal.configKey] as FocalPositionMap | undefined) ?? {};
        const pos = map[posModal.url] ?? { x: 50, y: 50 };
        return (
          <PhotoPositionModal
            src={posModal.url}
            initialX={pos.x}
            initialY={pos.y}
            aspectWidth={posModal.aspectWidth}
            aspectHeight={posModal.aspectHeight}
            onSave={(x, y) => {
              setFormConfig((prev) => ({
                ...prev,
                [posModal.configKey]: {
                  ...((prev[posModal.configKey] as FocalPositionMap | undefined) ?? {}),
                  [posModal.url]: { x, y },
                },
              }));
            }}
            onClose={() => setPosModal(null)}
          />
        );
      })()}

      {deleting && (
        <ConfirmModal
          message={`Delete widget "${deleting.name}"?`}
          onConfirm={() => handleDelete(deleting.id)}
          onCancel={() => setDeleting(null)}
        />
      )}

      {showPreview && (
        <div
          onClick={() => setShowPreview(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 900,
            background: 'rgba(0,0,0,0.3)',
          }}
        />
      )}

      <a.div style={{
        ...previewSpring,
        position: 'fixed', right: 0, top: 0, height: '100vh', width: 520,
        background: '#f5f5f7', zIndex: 950, overflowY: 'auto',
        boxShadow: '-4px 0 24px rgba(0,0,0,0.12)',
      }}>
        <div style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e0e0e0', background: '#fff' }}>
          <strong style={{ fontSize: '0.9rem', color: '#1d1d1f' }}>Widget Preview</strong>
          <button className="admin-btn admin-btn-sm" onClick={() => setShowPreview(false)}>
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
        <div style={{ padding: '1.25rem', display: 'flex', justifyContent: 'center' }}>
          <div className="top-right hero-widgets">
            {items.filter(w => w.is_enabled).map((w) => (
              <div className="widget-wrapper" key={w.id}>
                <div className={`widget ${w.type === 'desk' ? 'widget-small desk-widget' : w.type === 'contact' ? 'links-widget' : 'widget-large'}${w.type === 'photo' ? ' photo-widget' : ''}${w.type === 'github' ? ' github-widget' : ''}`}>
                  {w.type === 'contact' && <ContactLinksWidget email={w.config?.email as string | undefined} />}
                  {w.type === 'desk' && <DeskCarousel />}
                  {w.type === 'interactives' && <WidgetCarousel galleryImages={w.config?.gallery as string[]} galleryPositions={w.config?.galleryPositions as FocalPositionMap | undefined} slides={w.config?.slides as string[]} />}
                  {w.type === 'photo' && <PhotoCarousel photos={w.config?.photos as string[]} interval={w.config?.interval as number} photoPositions={w.config?.photoPositions as Record<string, { x: number; y: number }>} />}
                  {w.type === 'github' && <GithubContributions />}
                </div>
                {shouldShowWidgetLabel(w) && <p className="widget-label">{w.name}</p>}
              </div>
            ))}
          </div>
        </div>
      </a.div>
    </div>
  );
}
