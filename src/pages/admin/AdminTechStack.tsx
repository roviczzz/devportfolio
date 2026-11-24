import { useEffect, useState, useRef } from 'react';
import { useSpring, animated } from '@react-spring/web';
import { supabase } from '../../utils/supabase';
import ImageUploader from '../../components/admin/ImageUploader';
import type { TechStackItem, TechCategory } from '../../utils/types';
import { useToast } from '../../hooks/useToast';
import { validateCategoryName } from '../../utils/validations';
import { fetchAndUploadTechLogo, resolveTechDomain } from '../../utils/logodev';
import { guardDragStart } from '../../utils/drag';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCode, faGripVertical, faTrash, faPen } from '@fortawesome/free-solid-svg-icons';
import { SlideDown, FadeInUp } from '../../components/admin/Animations';
import CollapsibleCard from '../../components/admin/CollapsibleCard';
import ConfirmModal from '../../components/admin/ConfirmModal';
import LoadingSpinner from '../../components/admin/LoadingSpinner';

const emptyForm = { name: '', category: '', icon_url: '' };

export default function AdminTechStack() {
  const { showToast } = useToast();
  const [items, setItems] = useState<TechStackItem[]>([]);
  const [categories, setCategories] = useState<TechCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleting, setDeleting] = useState<TechStackItem | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<string | null>(null);
  const [collapsedCats, setCollapsedCats] = useState<string[]>([]);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [categoryDraft, setCategoryDraft] = useState('');
  const [syncingLogos, setSyncingLogos] = useState(false);
  const [fetchingSingleLogo, setFetchingSingleLogo] = useState(false);
  const [logoDomainOverride, setLogoDomainOverride] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  const endDrag = () => {
    setCollapsedCats([]);
    setDraggedIdx(null);
    setHoveredIdx(null);
  };

  useEffect(() => {
    window.addEventListener('dragend', endDrag);
    return () => window.removeEventListener('dragend', endDrag);
  }, []);

  useEffect(() => {
    if (!editingCategory) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditingCategory(null);
        setCategoryDraft('');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [editingCategory]);

  const handleContainerDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedIdx === null || hoveredIdx === null || draggedIdx === hoveredIdx) return endDrag();

    const reordered = [...categories];
    const [moved] = reordered.splice(draggedIdx, 1);
      const targetIdx = hoveredIdx;
    reordered.splice(targetIdx, 0, moved);

    setCategories(reordered);

    for (let idx = 0; idx < reordered.length; idx++) {
      if (reordered[idx].sort_order !== idx) {
        reordered[idx].sort_order = idx;
        supabase.from('tech_categories').update({ sort_order: idx }).eq('id', reordered[idx].id).then();
      }
    }
    showToast('Categories reordered', 'success');

    endDrag();
  };

  const handleContainerDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedIdx === null) return;
    const catEls = document.querySelectorAll<HTMLElement>('[data-cat-index]');
    let bestIdx = -1;
    let bestDist = Infinity;
    catEls.forEach((el) => {
      const idx = Number(el.dataset.catIndex);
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
    Promise.all([
      supabase.from('tech_stack').select('*').order('category').order('name'),
      supabase.from('tech_categories').select('*').order('sort_order')
    ]).then(([techRes, catRes]) => {
      if (techRes.data) setItems(techRes.data as TechStackItem[]);
      if (catRes.data) setCategories(catRes.data as TechCategory[]);
      setLoading(false);
    });
  }, []);

  const reloadItems = async () => {
    const [techRes, catRes] = await Promise.all([
      supabase.from('tech_stack').select('*').order('category').order('name'),
      supabase.from('tech_categories').select('*').order('sort_order')
    ]);
    if (techRes.data) setItems(techRes.data as TechStackItem[]);
    if (catRes.data) setCategories(catRes.data as TechCategory[]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (form.category) {
        const exists = categories.find(c => c.name === form.category);
        if (!exists) {
          const maxOrder = categories.reduce((m, c) => Math.max(m, c.sort_order), -1);
          await supabase.from('tech_categories').insert({ name: form.category, sort_order: maxOrder + 1 });
        }
      }

      if (editingId) {
        await supabase.from('tech_stack').update(form).eq('id', editingId);
        showToast('Tech updated', 'success');
      } else {
        await supabase.from('tech_stack').insert(form);
        showToast('Tech added', 'success');
      }
      setAdding(false);
      setEditingId(null);
      setForm(emptyForm);
      setLogoDomainOverride('');
      reloadItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const getLogoDevToken = () =>
    ((import.meta.env.VITE_LOGODEV_KEY as string | undefined) ||
      (import.meta.env.VITE_LOGODEV_PUBLIC_KEY as string | undefined) ||
      '').trim();

  const handleSyncLogos = async () => {
    const token = getLogoDevToken();
    if (!token) {
      showToast('Set VITE_LOGODEV_KEY in .env first', 'error');
      return;
    }
    const missingItems = items.filter((item) => !item.icon_url || !item.icon_url.trim());
    if (missingItems.length === 0) {
      showToast('All tech items already have logos', 'success');
      return;
    }

    setSyncingLogos(true);
    let syncedCount = 0;
    let skippedCount = 0;

    try {
      for (const item of missingItems) {
        const publicUrl = await fetchAndUploadTechLogo({ name: item.name, token });
        if (publicUrl) {
          const { error } = await supabase
            .from('tech_stack')
            .update({ icon_url: publicUrl })
            .eq('id', item.id);
          if (error) throw new Error(error.message);
          syncedCount++;
        } else {
          skippedCount++;
        }
      }
      await reloadItems();
      showToast(
        `Synced ${syncedCount} logo(s)${skippedCount > 0 ? ` (${skippedCount} kept as text pill)` : ''}`,
        'success'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Logo sync failed', 'error');
    } finally {
      setSyncingLogos(false);
    }
  };

  const handleFetchSingleLogo = async () => {
    const token = getLogoDevToken();
    if (!token) {
      showToast('Set VITE_LOGODEV_KEY in .env first', 'error');
      return;
    }
    if (!form.name.trim() && !logoDomainOverride.trim()) {
      showToast('Enter a tech name or domain first', 'error');
      return;
    }

    setFetchingSingleLogo(true);
    try {
      const publicUrl = await fetchAndUploadTechLogo({
        name: form.name,
        token,
        domainOverride: logoDomainOverride,
      });
      if (publicUrl) {
        setForm((prev) => ({ ...prev, icon_url: publicUrl }));
        showToast('Logo fetched from Logo.dev', 'success');
      } else {
        showToast('No logo found on Logo.dev (try entering a domain override)', 'error');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Logo fetch failed', 'error');
    } finally {
      setFetchingSingleLogo(false);
    }
  };

  const handleEdit = (item: TechStackItem) => {
    setForm({ name: item.name, category: item.category || '', icon_url: item.icon_url || '' });
    setLogoDomainOverride('');
    setEditingId(item.id);
  };

  const handleDelete = async (id: string) => {
    try {
      await supabase.from('tech_stack').delete().eq('id', id);
      setDeleting(null);
      showToast('Tech deleted', 'success');
      reloadItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setLogoDomainOverride('');
  };

  const handleDeleteCategoryKeepItems = async (catName: string) => {
    try {
      await Promise.all([
        supabase.from('tech_stack').update({ category: null }).eq('category', catName),
        supabase.from('tech_categories').delete().eq('name', catName),
      ]);
      setDeletingCategory(null);
      showToast('Category deleted, items kept', 'success');
      reloadItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const handleDeleteCategoryAll = async (catName: string) => {
    try {
      await Promise.all([
        supabase.from('tech_stack').delete().eq('category', catName),
        supabase.from('tech_categories').delete().eq('name', catName),
      ]);
      setDeletingCategory(null);
      showToast('Category and items deleted', 'success');
      reloadItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const startRename = (catName: string) => {
    setCategoryDraft(catName);
    setEditingCategory(catName);
  };

  const cancelRename = () => {
    setEditingCategory(null);
    setCategoryDraft('');
  };

  const handleRenameCategory = async (catName: string) => {
    const newName = categoryDraft.trim();
    const catObj = categories.find((c) => c.name === catName);
    if (!catObj) {
      showToast('Category not found', 'error');
      cancelRename();
      return;
    }
    const existingNames = categories.filter((c) => c.name !== catName).map((c) => c.name);
    const validation = validateCategoryName(newName, existingNames);
    if (!validation.valid) {
      showToast(validation.error ?? 'Invalid category name', 'error');
      return;
    }
    try {
      await supabase.from('tech_categories').update({ name: newName }).eq('id', catObj.id);
      await supabase.from('tech_stack').update({ category: newName }).eq('category', catName);
      cancelRename();
      showToast('Category renamed', 'success');
      reloadItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Rename failed', 'error');
      cancelRename();
      reloadItems();
    }
  };

  const grouped = items.reduce<Record<string, TechStackItem[]>>((acc, item) => {
    const cat = item.category || 'Uncategorized';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  const dbCatNames = categories.map(c => c.name);
  const extraCats = Object.keys(grouped).filter(c => !dbCatNames.includes(c));
  const finalCategories = [...dbCatNames, ...extraCats];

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
          {finalCategories.map(cat => (
            <option key={cat} value={cat} />
          ))}
        </datalist>
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="admin-label">Icon</label>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
          <input
            className="admin-input"
            style={{ flex: 1, minWidth: 180 }}
            value={logoDomainOverride}
            onChange={(e) => setLogoDomainOverride(e.target.value)}
            placeholder={`Optional domain override${resolveTechDomain(form.name) ? ` (auto: ${resolveTechDomain(form.name)})` : ' (e.g. react.dev)'}`}
          />
          <button
            type="button"
            className="admin-btn"
            onClick={handleFetchSingleLogo}
            disabled={fetchingSingleLogo}
          >
            {fetchingSingleLogo ? 'Fetching...' : 'Fetch from Logo.dev'}
          </button>
        </div>
        <ImageUploader onUpload={(url) => setForm({ ...form, icon_url: url })} currentUrl={form.icon_url} folder="tech-stack" aspect={1} />
      </div>
    </>
  );

  return (
    <div>
      <div className="admin-page-header">
        <h2><FontAwesomeIcon icon={faCode} style={{color: "#262126", marginRight: 8}} /> Tech Stack</h2>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className="admin-btn"
            onClick={handleSyncLogos}
            disabled={syncingLogos || loading}
          >
            {syncingLogos ? 'Syncing Logos...' : 'Sync Logos'}
          </button>
          <button className="admin-btn admin-btn-primary" onClick={() => { setAdding(true); setEditingId(null); setForm(emptyForm); setLogoDomainOverride(''); }}>+ Add</button>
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
          {finalCategories.map(catName => {
        const catObj = categories.find(c => c.name === catName);
        const isDraggable = !!catObj;
        const catIdx = catObj ? categories.findIndex(c => c.name === catName) : -1;

        return (
          <CategoryGroup
            key={catName}
            catName={catName}
            items={grouped[catName] || []}
            collapsed={collapsedCats.includes(catName)}
            isDraggable={isDraggable}
            catIdx={catIdx}
            draggedIdx={draggedIdx}
            hoveredIdx={hoveredIdx}
            editingId={editingId}
            formRef={formRef}
            onDragStarted={() => {
              setDraggedIdx(catIdx);
              setCollapsedCats(finalCategories.filter(c => c !== catName));
            }}
            onDeleteCategory={isDraggable ? () => setDeletingCategory(catName) : undefined}
            editingCategory={editingCategory}
            categoryDraft={categoryDraft}
            onStartRename={startRename}
            onDraftChange={setCategoryDraft}
            onRenameSubmit={() => handleRenameCategory(catName)}
            onRenameCancel={cancelRename}
            handleEdit={handleEdit}
            handleDeleteClick={(item) => setDeleting(item)}
            handleSave={handleSave}
            cancelEdit={cancelEdit}
            formFields={formFields}
          />
        );
      })}
        </div>
      )}

      {deleting && (
        <ConfirmModal
          message={`Delete tech "${deleting.name}"?`}
          onConfirm={() => handleDelete(deleting.id)}
          onCancel={() => setDeleting(null)}
        />
      )}

      {deletingCategory && (
        <div className="modal-overlay" onClick={() => setDeletingCategory(null)}>
          <div className="modal-content" style={{ maxWidth: 420, padding: 32 }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600 }}>Delete "{deletingCategory}"</h3>
            <p style={{ fontSize: '0.9rem', color: '#666', margin: '0.75rem 0 1.5rem', lineHeight: 1.6 }}>
              Choose what happen to items inside this category.
            </p>
            <button
              className="admin-btn admin-btn-danger"
              style={{ width: '100%', justifyContent: 'center', padding: '0.6rem 1rem', border: '1px solid var(--admin-danger)' }}
              onClick={() => handleDeleteCategoryAll(deletingCategory)}
            >
              Delete Everything
            </button>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button
                className="admin-btn"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => handleDeleteCategoryKeepItems(deletingCategory)}
              >
                Keep Items
              </button>
              <button
                className="admin-btn"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => setDeletingCategory(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CategoryGroup({
  catName,
  items,
  collapsed,
  isDraggable,
  catIdx,
  draggedIdx,
  hoveredIdx,
  editingId,
  formRef,
  onDragStarted,
  onDeleteCategory,
  editingCategory,
  categoryDraft,
  onStartRename,
  onDraftChange,
  onRenameSubmit,
  onRenameCancel,
  handleEdit,
  handleDeleteClick,
  handleSave,
  cancelEdit,
  formFields,
}: {
  catName: string;
  items: TechStackItem[];
  collapsed: boolean;
  isDraggable: boolean;
  catIdx: number;
  draggedIdx: number | null;
  hoveredIdx: number | null;
  editingId: string | null;
  formRef: React.RefObject<HTMLFormElement | null>;
  onDragStarted: () => void;
  onDeleteCategory?: () => void;
  editingCategory: string | null;
  categoryDraft: string;
  onStartRename: (catName: string) => void;
  onDraftChange: (value: string) => void;
  onRenameSubmit: () => void;
  onRenameCancel: () => void;
  handleEdit: (item: TechStackItem) => void;
  handleDeleteClick: (item: TechStackItem) => void;
  handleSave: (e: React.FormEvent) => Promise<void>;
  cancelEdit: () => void;
  formFields: React.JSX.Element;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(0);

  const isEditing = editingCategory === catName;

  useEffect(() => {
    if (contentRef.current) {
      const h = contentRef.current.scrollHeight;
      if (h > 0) setContentHeight(h);
    }
  }, [items]);

  const springProps = useSpring({
    height: collapsed ? 0 : contentHeight,
    opacity: collapsed ? 0 : 1,
    config: { tension: 280, friction: 25 },
  });

  const ITEM_H = 64;
  const getShift = () => {
    if (draggedIdx === null || hoveredIdx === null) return 0;
    if (catIdx === draggedIdx) return 0;
    if (draggedIdx < hoveredIdx && catIdx > draggedIdx && catIdx <= hoveredIdx) return -ITEM_H;
    if (draggedIdx > hoveredIdx && catIdx >= hoveredIdx && catIdx < draggedIdx) return ITEM_H;
    return 0;
  };
  const shift = getShift();
  const isDragging = catIdx === draggedIdx;
  const isLiveShift = draggedIdx !== null && shift !== 0;

  return (
    <div
      data-cat-index={catIdx}
      style={{
        marginBottom: '1.5rem',
        transform: shift ? `translateY(${shift}px)` : undefined,
        transition: draggedIdx !== null ? 'transform 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)' : undefined,
        ...(isDragging ? { opacity: 0 } : {}),
        ...(isLiveShift ? { position: 'relative' as const, zIndex: 5 } : {}),
      }}
      draggable={isDraggable && !isEditing && editingId === null}
      onDragStart={(e) => {
        if (!isDraggable || !guardDragStart(e)) return e.preventDefault();
        const header = (e.currentTarget as HTMLElement).querySelector('.admin-category-header') as HTMLElement || e.currentTarget;
        if (e.dataTransfer.setDragImage) {
          e.dataTransfer.setDragImage(header, 24, 24);
        }
        e.dataTransfer.setData('text/plain', String(catIdx));
        e.dataTransfer.effectAllowed = 'move';
        setTimeout(() => onDragStarted(), 0);
      }}
      onDragOver={(e) => e.preventDefault()}
    >
      <h3 className="admin-category-header" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {isDraggable && !isEditing && (
          <span data-drag-handle style={{ cursor: 'grab', color: '#c7c7cc', fontSize: '1rem' }} title="Drag to reorder">
            <FontAwesomeIcon icon={faGripVertical} />
          </span>
        )}
        {isEditing ? (
          <form
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, margin: 0 }}
            onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); onRenameSubmit(); }}
          >
            <input
              className="admin-input"
              value={categoryDraft}
              onChange={(e) => onDraftChange(e.target.value)}
              autoFocus
              placeholder="Category name"
            />
            <button type="submit" className="admin-btn admin-btn-sm admin-btn-primary">Save</button>
            <button type="button" className="admin-btn admin-btn-sm" onClick={(e) => { e.stopPropagation(); onRenameCancel(); }}>Cancel</button>
          </form>
        ) : (
          <>
            {catName}
            {isDraggable && (
              <span
                style={{ cursor: 'pointer', color: '#007aff', fontSize: '0.8rem', opacity: 0.6 }}
                title="Rename category"
                onClick={(e) => { e.stopPropagation(); onStartRename(catName); }}
              >
                <FontAwesomeIcon icon={faPen} />
              </span>
            )}
            {isDraggable && (
              <span
                style={{ cursor: 'pointer', color: '#ff3b30', fontSize: '0.8rem', marginLeft: 'auto', opacity: 0.6 }}
                title="Delete category"
                onClick={(e) => { e.stopPropagation(); onDeleteCategory?.(); }}
              >
                <FontAwesomeIcon icon={faTrash} />
              </span>
            )}
          </>
        )}
      </h3>
      <animated.div style={{ overflow: 'hidden', ...springProps }}>
        <div ref={contentRef}>
          {items.map((item, i) => (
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
                      <button className="admin-btn admin-btn-sm admin-btn-danger" onClick={(e) => { e.stopPropagation(); handleDeleteClick(item); }}>Delete</button>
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
      </animated.div>
    </div>
  );
}
