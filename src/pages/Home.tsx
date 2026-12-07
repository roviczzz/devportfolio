import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTransition, useSpring, useSprings, a } from '@react-spring/web';
import { MapPin, ChevronDown, ChevronRight, ExternalLink, ImageIcon } from 'lucide-react';
import { mountGlyphField, isGlyphFieldSupported } from 'asciify-engine/field';
import { getOptimizedUrl } from '../utils/images';
import cmdk, { filterItems, getItemIndex } from 'react-cmdk';
import 'react-cmdk/dist/cmdk.css';

const CommandPalette = (cmdk as any).default || cmdk; // eslint-disable-line @typescript-eslint/no-explicit-any
import ProjectModal, { type Project } from '../components/ProjectModal';
import WidgetCarousel from '../components/WidgetCarousel';
import DeskCarousel from '../components/DeskCarousel';
import GithubContributions from '../components/GithubContributions';
import PhotoCarousel from '../components/PhotoCarousel';
import ContactLinksWidget from '../components/ContactLinksWidget';
import SpringButton from '../components/SpringButton';
import ProjectPreviewCard from '../components/ProjectPreviewCard';
import TechItemBadge from '../components/TechItemBadge';
import { Tooltip, TooltipGroup } from '../components/ui/tooltip-group';
import { resolvePreviewProject } from '../utils/preview';
import CertPreviewModal from '../components/CertPreviewModal';
import { supabase } from '../utils/supabase';
import { shouldShowWidgetLabel } from '../utils/widgets';
import { getCoverImageStyle } from '../components/admin/bannerPositionHelpers';
import { THEME_PALETTES, getInitialTheme, nextTheme, setTheme, startThemeTransition } from '../utils/theme';
import type { Experience, TechStackItem, Certificate, Widget, TechCategory, SocialLink, FocalPositionMap, Theme, TransitionOrigin } from '../utils/types';

const STORAGE = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/portfolio-assets/`;
const ABOUT_DELAY_MS = 100;
const prefetchedProjectImages = new Set<string>();

function prefetchProjectImage(project: Project | null) {
  const cover = project?.images?.find(Boolean);
  if (!cover) return;
  const url = getOptimizedUrl(cover, 800, 450, 75, 'contain');
  if (prefetchedProjectImages.has(url)) return;
  prefetchedProjectImages.add(url);
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
}
const WIDGET_BASE_DELAY_MS = 180;
const WIDGET_STAGGER_MS = 75;
const SECTION_COUNT = 4;

const Home = () => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [cmdkSearch, setCmdkSearch] = useState('');
  const [cmdkPage, setCmdkPage] = useState<'root' | 'projects' | 'certs'>('root');
  const [cmdkSelected, setCmdkSelected] = useState(0);

  const [aboutData, setAboutData] = useState<import('../utils/types').About | null>(null);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [techStack, setTechStack] = useState<TechStackItem[]>([]);
  const [techCategories, setTechCategories] = useState<TechCategory[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [widgets, setWidgets] = useState<Widget[]>([]);
  const [resumeUrl, setResumeUrl] = useState('');
  const [previewCert, setPreviewCert] = useState<Certificate | null>(null);
  const [dataReady, setDataReady] = useState(false);
  const [ready, setReady] = useState(false);
  const [revealedSections, setRevealedSections] = useState<boolean[]>(() =>
    Array(SECTION_COUNT).fill(typeof IntersectionObserver === 'undefined')
  );
  const [nearSectionEnd, setNearSectionEnd] = useState(false);
  const sectionRefs = useRef<(HTMLElement | null)[]>(Array(SECTION_COUNT).fill(null));
  const [fieldActive, setFieldActive] = useState(false);
  const [theme, setThemeState] = useState<Theme>(() => getInitialTheme());
  const fieldCanvasRef = useRef<HTMLCanvasElement>(null);
  const fieldInstanceRef = useRef<ReturnType<typeof mountGlyphField> | null>(null);
  const isTransitioningRef = useRef(false);
  const prevCmdkOpenRef = useRef(false);

  useEffect(() => {
    if (prevCmdkOpenRef.current && !cmdkOpen) {
      const blurViewAll = () => {
        const active = document.activeElement;
        if (active instanceof HTMLElement && active.classList.contains('view-all-btn')) {
          active.blur();
        }
      };
      blurViewAll();
      const frameId = requestAnimationFrame(blurViewAll);
      prevCmdkOpenRef.current = false;
      return () => cancelAnimationFrame(frameId);
    }
    prevCmdkOpenRef.current = cmdkOpen;
  }, [cmdkOpen]);

  useEffect(() => {
    setTheme(theme);
    const palette = THEME_PALETTES[theme];
    fieldInstanceRef.current?.update({
      ink: palette.fieldInk,
      background: palette.fieldBackground,
    });
  }, [theme]);

  const handleToggleTheme = (origin?: TransitionOrigin) => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;

    void startThemeTransition(
      () => {
        flushSync(() => {
          setThemeState((current) => {
            const next = nextTheme(current);
            setTheme(next);
            const palette = THEME_PALETTES[next];
            fieldInstanceRef.current?.update({
              ink: palette.fieldInk,
              background: palette.fieldBackground,
            });
            return next;
          });
        });
      },
      { origin }
    ).finally(() => {
      isTransitioningRef.current = false;
    });
  };

  useEffect(() => {
    const canvas = fieldCanvasRef.current;
    if (!canvas || !isGlyphFieldSupported()) return;
    let cancelled = false;
    let field: ReturnType<typeof mountGlyphField> | null = null;
    const initialPalette = THEME_PALETTES[getInitialTheme()];
    try {
      field = mountGlyphField(canvas, {
        scene: 'flow',
        charset: ' .,:-+ROVICRODRIGUEZ',
        font: 'Geist, Inter, sans-serif',
        cellSize: 13, cellAspect: 0.8,
        color: 'ink', ink: initialPalette.fieldInk, shade: 1,
        vignette: 0.35,
        hover: 'fluid',
        fluid: { radius: 0.09, refraction: 0.04, glow: 0.7 },
        background: initialPalette.fieldBackground,
        speed: 1,
        label: 'ROVIC RODRIGUEZ drawn as a flowing ASCII character field',
      });
    } catch {
      return;
    }
    const mountedField = field;
    fieldInstanceRef.current = mountedField;
    mountedField.ready.then(() => {
      if (!cancelled) setFieldActive(true);
    }).catch(() => {});
    return () => {
      cancelled = true;
      fieldInstanceRef.current = null;
      mountedField.destroy();
    };
  }, []);

  useEffect(() => {
    if (fieldActive) document.body.classList.add('field-active');
    return () => { document.body.classList.remove('field-active'); };
  }, [fieldActive]);

  useEffect(() => {
    Promise.all([
      supabase.from('about').select('*').limit(1).then(({ data }) => {
        if (data && data.length > 0) setAboutData(data[0] as import('../utils/types').About);
      }),
      supabase.from('experiences').select('*').order('start_date', { ascending: false }).then(({ data }) => {
        if (data) setExperiences(data as Experience[]);
      }),
      supabase.from('tech_stack').select('*').order('name').then(({ data }) => {
        if (data) setTechStack(data as TechStackItem[]);
      }),
      supabase.from('tech_categories').select('*').order('sort_order', { ascending: true }).then(({ data }) => {
        if (data) setTechCategories(data as TechCategory[]);
      }),
      supabase.from('certificates').select('*').order('date_issued', { ascending: false }).then(({ data }) => {
        if (data) setCertificates(data as Certificate[]);
      }),
      supabase.from('projects').select('*').order('sort_order', { ascending: true }).then(({ data }) => {
        if (data) setProjects(data as Project[]);
      }),
      supabase.from('widgets').select('*').eq('is_enabled', true).order('sort_order').then(({ data }) => {
        if (data) setWidgets(data as Widget[]);
      }),
      supabase.from('social_links').select('*').order('sort_order').then(({ data }) => {
        if (data) setSocialLinks(data as SocialLink[]);
      }),
      supabase.from('resume').select('url').limit(1).maybeSingle().then(({ data }) => {
        if (data?.url) setResumeUrl(data.url);
      }),
    ]).then(() => setDataReady(true)).catch(() => setDataReady(true));
  }, []);

  useEffect(() => {
    if (!dataReady) return;
    const fallback = setTimeout(() => setReady(true), 1500);

    requestAnimationFrame(() => {
      const imgs = document.querySelectorAll<HTMLImageElement>('.landing-page img:not([loading="lazy"])');
      if (imgs.length === 0) { setReady(true); clearTimeout(fallback); return; }

      let loaded = 0;
      const onLoad = () => {
        loaded++;
        if (loaded >= imgs.length) { setReady(true); clearTimeout(fallback); }
      };

      imgs.forEach(img => {
        if (img.complete) onLoad();
        else { img.addEventListener('load', onLoad, { once: true }); img.addEventListener('error', onLoad, { once: true }); }
      });
    });

    return () => clearTimeout(fallback);
  }, [dataReady]);

  useEffect(() => {
    if (selectedProject || previewCert) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [selectedProject, previewCert]);

  const prefersReducedMotion =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

  const spring = useSpring({
    opacity: ready ? 1 : 0,
    transform: ready ? 'translateY(0)' : 'translateY(20px)',
    config: { mass: 1, tension: 280, friction: 30 },
  });

  const aboutSpring = useSpring({
    opacity: ready ? 1 : 0,
    transform: ready ? 'translateY(0px)' : 'translateY(16px)',
    delay: ready && !prefersReducedMotion ? ABOUT_DELAY_MS : 0,
    immediate: prefersReducedMotion,
    config: { mass: 1, tension: 260, friction: 28 },
  });

  const [widgetSprings] = useSprings(
    widgets.length,
    (index) => ({
      opacity: ready ? 1 : 0,
      transform: ready ? 'translateY(0px) scale(1)' : 'translateY(18px) scale(0.97)',
      delay: ready && !prefersReducedMotion ? WIDGET_BASE_DELAY_MS + index * WIDGET_STAGGER_MS : 0,
      immediate: prefersReducedMotion,
      config: { mass: 1, tension: 240, friction: 26 },
    }),
    [ready, widgets.length, prefersReducedMotion]
  );

  useEffect(() => {
    if (!ready || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const revealedIndices: number[] = [];
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = sectionRefs.current.indexOf(entry.target as HTMLElement);
          if (index !== -1) {
            revealedIndices.push(index);
            observer.unobserve(entry.target);
          }
        }
        if (revealedIndices.length === 0) return;
        setRevealedSections((prev) => {
          let changed = false;
          const next = [...prev];
          for (const index of revealedIndices) {
            if (!next[index]) {
              next[index] = true;
              changed = true;
            }
          }
          return changed ? next : prev;
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    for (const el of sectionRefs.current) {
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    const nextIndex = revealedSections.findIndex((revealed) => !revealed);
    const updateNearSectionEnd = () => {
      if (nextIndex === -1) {
        setNearSectionEnd(false);
        return;
      }
      const nextEl = sectionRefs.current[nextIndex];
      if (!nextEl) {
        setNearSectionEnd(false);
        return;
      }
      const { top } = nextEl.getBoundingClientRect();
      setNearSectionEnd(top <= window.innerHeight + 220);
    };

    const frameId = requestAnimationFrame(updateNearSectionEnd);
    window.addEventListener('scroll', updateNearSectionEnd, { passive: true });
    window.addEventListener('resize', updateNearSectionEnd, { passive: true });

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', updateNearSectionEnd);
      window.removeEventListener('resize', updateNearSectionEnd);
    };
  }, [ready, revealedSections]);

  const showScrollHint = ready && revealedSections.some((revealed) => !revealed) && nearSectionEnd;

  const handleScrollToNextSection = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    const nextIndex = revealedSections.findIndex((revealed) => !revealed);
    if (nextIndex !== -1) {
      sectionRefs.current[nextIndex]?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const sectionSprings = useSprings(
    SECTION_COUNT,
    revealedSections.map((revealed) => {
      const isVisible = ready && revealed;
      return {
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0px)' : 'translateY(24px)',
        immediate: prefersReducedMotion,
        config: { mass: 1, tension: 220, friction: 28 },
      };
    })
  );

  const modalTransition = useTransition(selectedProject, {
    from: { opacity: 0, transform: 'translateY(20px) scale(0.98)' },
    enter: { opacity: 1, transform: 'translateY(0px) scale(1)' },
    leave: { opacity: 0, transform: 'translateY(20px) scale(0.98)' },
    config: { tension: 300, friction: 25 },
  });

  const groupedTech = techStack.reduce<Record<string, TechStackItem[]>>((acc, item) => {
    const cat = item.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  const filteredProjects = useMemo(
    () =>
      filterItems(
        [
          {
            heading: 'Projects',
            id: 'projects',
            items: projects.map((p) => ({
              id: p.id,
              children: (
                <div className="cmdk-custom-item cmdk-project-item">
                  <div className="cmdk-project-item-text">
                    <span className="cmdk-custom-item-title">{p.title}</span>
                    <span className="cmdk-custom-item-subtitle">{p.desc}</span>
                  </div>
                  <span className="cmdk-view-label">View Project</span>
                </div>
              ),
              keywords: [p.title, p.role],
              label: 'View',
              onClick: () => {
                setSelectedProject(p);
                setCmdkOpen(false);
              },
            })),
          },
        ],
        cmdkSearch
      ),
    [projects, cmdkSearch]
  );

  const visibleProjects = useMemo(
    () =>
      (filteredProjects[0]?.items ?? [])
        .map((item) => projects.find((p) => p.id === item.id))
        .filter((p): p is Project => !!p),
    [filteredProjects, projects]
  );
  const previewProject = resolvePreviewProject(visibleProjects, cmdkSelected);

  useEffect(() => {
    if (cmdkOpen && cmdkPage === 'projects' && previewProject) {
      prefetchProjectImage(previewProject);
    }
  }, [cmdkOpen, cmdkPage, previewProject]);

  const filteredCerts = useMemo(
    () =>
      filterItems(
        [
          {
            heading: 'Certifications',
            id: 'certs',
            items: certificates.map((c) => ({
              id: c.id,
              children: (
                <div className="cmdk-custom-item">
                  <span className="cmdk-custom-item-title">{c.name}</span>
                  <span className="cmdk-custom-item-subtitle">{c.issuer}</span>
                </div>
              ),
              keywords: [c.name, c.issuer || ''],
              label: 'View',
              onClick: () => {
                if (c.url) window.open(c.url, '_blank', 'noopener');
                setCmdkOpen(false);
              },
            })),
          },
        ],
        cmdkSearch
      ),
    [certificates, cmdkSearch]
  );

  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (aboutData?.page_title) {
      document.title = aboutData.page_title;
    }
  }, [aboutData?.page_title]);

  const techStackContent = techCategories.length > 0
    ? techCategories.map((category) => {
        const items = groupedTech[category.name] || [];
        if (items.length === 0) return null;
        return (
          <div className="tech-category-row" key={category.id}>
            <h3 className="tech-cat-inline-title">{category.name}</h3>
            <div className="tech-list-inline">
              {items.map((item) => (
                <TechItemBadge key={item.id} item={item} />
              ))}
            </div>
          </div>
        );
      })
    : Object.entries(groupedTech).map(([category, items]) => (
        <div className="tech-category-row" key={category}>
          <h3 className="tech-cat-inline-title">{category}</h3>
          <div className="tech-list-inline">
            {items.map((item) => (
              <TechItemBadge key={item.id} item={item} />
            ))}
          </div>
        </div>
      ));

  const experienceContent = experiences.length > 0 ? experiences.slice(0, 4).map((exp) => (
    <div className="list-item-row" key={exp.id}>
      {exp.image_url && <img src={getOptimizedUrl(exp.image_url, 120, 120)} alt={exp.company || ''} className="item-image" loading="lazy" decoding="async" />}
      <div className="item-text-group">
        <h3 className="item-title">{exp.title}</h3>
        <p className="item-subtitle">
          {exp.company}{exp.start_date ? ` • ${exp.start_date.slice(0, 4)}` : ''}{exp.end_date ? `-${exp.end_date.slice(0, 4)}` : ''}
        </p>
      </div>
    </div>
  )) : (
    <>
      <div className="list-item-row">
        <img src={`${STORAGE}experiences/matchme.webp`} alt="Match Me Auto Group" className="item-image" />
        <div className="item-text-group">
          <h3 className="item-title">Full Stack Web Developer & Project Lead</h3>
          <p className="item-subtitle">Match Me Auto Group • Internship • 2026</p>
        </div>
      </div>
      <div className="list-item-row">
        <img src={`${STORAGE}experiences/cicssg.webp`} alt="DLSU-D CICSSG" className="item-image" />
        <div className="item-text-group">
          <h3 className="item-title">Media & Technicals, Logistics Committee</h3>
          <p className="item-subtitle">DLSU-D CICSSG • 2024-2026</p>
        </div>
      </div>
      <div className="list-item-row">
        <img src={`${STORAGE}experiences/sot.webp`} alt="Saints of Today" className="item-image" />
        <div className="item-text-group">
          <h3 className="item-title">Media Member</h3>
          <p className="item-subtitle">Saints of Today • 2025</p>
        </div>
      </div>
      <div className="list-item-row">
        <img src={`${STORAGE}experiences/dlsud.webp`} alt="De La Salle University - Dasmarinas" className="item-image" />
        <div className="item-text-group">
          <h3 className="item-title">BS Information Technology</h3>
          <p className="item-subtitle">De La Salle University - Dasmarinas • 2026</p>
        </div>
      </div>
    </>
  );

  const certificatesContent = certificates.length > 0 ? certificates.slice(0, 3).map((cert) => (
    <SpringButton
      key={cert.id}
      href={cert.url || undefined}
      target={cert.url ? '_blank' : undefined}
      rel={cert.url ? 'noreferrer' : undefined}
      onClick={!cert.url && cert.image_url ? () => setPreviewCert(cert) : undefined}
      className="cert-btn"
    >
      <div className="cert-btn-content">
        <h3 className="cert-btn-title">{cert.name}</h3>
        <p className="cert-btn-subtitle">{cert.issuer}</p>
      </div>
      {cert.image_url && (
        <span
          className="cert-preview-icon"
          onClick={(e) => { e.stopPropagation(); e.preventDefault(); setPreviewCert(cert); }}
          title="Preview Certificate"
        >
          <ImageIcon size={14} />
        </span>
      )}
      {cert.url && <ExternalLink size={12} className="cert-external-icon" />}
    </SpringButton>
  )) : (
    <>
      <div className="list-item">
        <h3 className="item-title">Microcredential Preview Experience</h3>
        <p className="item-subtitle">AWS • 2026</p>
      </div>
      <div className="list-item">
        <h3 className="item-title">Certificate of Nomination for Best Capstone</h3>
        <p className="item-subtitle">De La Salle University - Dasmariñas • 2026</p>
      </div>
      <div className="list-item">
        <h3 className="item-title">Work Immersion Program</h3>
        <p className="item-subtitle">Topserve Service Solutions Inc. • 2022</p>
      </div>
    </>
  );

  const projectsContent = projects.length > 0 ? projects.slice(0, 4).map((project) => {
    const thumb = project.images?.filter(Boolean)[0];
    return (
      <div
        key={project.id}
        className={`list-item clickable${thumb ? ' has-thumb' : ''}`}
        onMouseEnter={() => prefetchProjectImage(project)}
        onFocus={() => prefetchProjectImage(project)}
        onClick={() => setSelectedProject(project)}
      >
        {thumb && (
          <div className="project-thumb-wrap">
            <img
              src={getOptimizedUrl(thumb, 400, 240, 75)}
              alt=""
              className="project-thumb"
              style={getCoverImageStyle(project.cover_position)}
              loading="lazy"
              decoding="async"
            />
          </div>
        )}
        <div className="project-item-text">
          <h3 className="item-title">{project.title}</h3>
          <p className="item-meta">{project.role}</p>
          <p className="item-desc">{project.desc}</p>
        </div>
      </div>
    );
  }) : (
    <>
      <div className="list-item clickable" onClick={() => setSelectedProject(PROJECTS_FALLBACK[0])}>
        <h3 className="item-title">Smart Cafe</h3>
        <p className="item-meta">Lead Project Developer</p>
        <p className="item-desc">A Full-Fledged Cafe E-Commerce System and powered by a Messenger Chatbot for Blessings Cafe</p>
      </div>
      <div className="list-item clickable" onClick={() => setSelectedProject(PROJECTS_FALLBACK[1])}>
        <h3 className="item-title">FretMojo</h3>
        <p className="item-meta">Developed Capstone Project</p>
        <p className="item-desc">A guitar-maintenance booking management system for Fret Mojo</p>
      </div>
      <div className="list-item clickable" onClick={() => setSelectedProject(PROJECTS_FALLBACK[2])}>
        <h3 className="item-title">Hiwaga Hackath0n</h3>
        <p className="item-meta">School Project</p>
        <p className="item-desc">Reservation prototype form for Hackathon participants</p>
      </div>
      <div className="list-item clickable" onClick={() => setSelectedProject(PROJECTS_FALLBACK[3])}>
        <h3 className="item-title">S-CORE</h3>
        <p className="item-meta">Co-Developed Capstone Project</p>
        <p className="item-desc">Job Request Management System for the Strategic Communications Office of De La Salle University - Dasmarinas</p>
      </div>
    </>
  );

  return (
    <>
      <div className="ascii-field" aria-hidden="true">
        <canvas ref={fieldCanvasRef} />
      </div>
      <a.div className="landing-page" role="main" style={spring}>
      <div className="top-layout">
        <div className="top-left">
          <section className="hero-section">
            <div className="hero-profile-container">
              <img src={aboutData?.avatar_url ? getOptimizedUrl(aboutData.avatar_url, 280, 280) : `${STORAGE}profile/photo-1.webp`} alt="Rovic Rodriguez" className="hero-profile-pic" loading="eager" decoding="async" />
            </div>
            <div className="hero-info">
              <h1 className="hero-name">Rovic Rodriguez</h1>
              <h2 className="hero-subtitle">{aboutData?.short_description}</h2>
              <p className="hero-location"><MapPin size={14} /> {aboutData?.location}</p>
            </div>
          </section>

          <a.section className="about-section" style={aboutSpring}>
            <p className="about-text">{aboutData?.content}</p>
          </a.section>
        </div>

        <div className="top-right hero-widgets">
          {widgets.map((w, index) => (
            <a.div className="widget-wrapper" key={w.id} style={widgetSprings[index]}>
              <div className={`widget ${w.type === 'desk' ? 'widget-small desk-widget' : w.type === 'contact' ? 'links-widget' : 'widget-large'}${w.type === 'photo' ? ' photo-widget' : ''}${w.type === 'github' ? ' github-widget' : ''}`}>
                {w.type === 'contact' && <ContactLinksWidget email={w.config?.email as string | undefined} resumeUrl={resumeUrl} theme={theme} onToggleTheme={handleToggleTheme} />}
                {w.type === 'desk' && <DeskCarousel images={w.config?.images as string[]} />}
                {w.type === 'interactives' && <WidgetCarousel galleryImages={w.config?.gallery as string[]} galleryPositions={w.config?.galleryPositions as FocalPositionMap | undefined} slides={w.config?.slides as string[]} />}
                {w.type === 'photo' && <PhotoCarousel photos={w.config?.photos as string[]} interval={w.config?.interval as number} photoPositions={w.config?.photoPositions as Record<string, { x: number; y: number }>} />}
                {w.type === 'github' && <GithubContributions />}
              </div>
              {shouldShowWidgetLabel(w) && <p className="widget-label">{w.name}</p>}
            </a.div>
          ))}
        </div>
      </div>

      <a.div ref={(el) => { sectionRefs.current[0] = el; }} data-revealed={ready && revealedSections[0] ? 'true' : 'false'} className="two-col" style={sectionSprings[0]}>
        <section className="tech-stack-section">
          <h2 className="section-title">Tech Stack</h2>
          <TooltipGroup>
            {techStackContent || (
              <>
                <div className="tech-category-row">
                  <h3 className="tech-cat-inline-title">Frontend</h3>
                  <div className="tech-list-inline">
                    <Tooltip label="Javascript" side="top"><span className="tech-item">Javascript</span></Tooltip>
                    <Tooltip label="Typescript" side="top"><span className="tech-item">Typescript</span></Tooltip>
                    <Tooltip label="React" side="top"><span className="tech-item">React</span></Tooltip>
                    <Tooltip label="Tailwind CSS" side="top"><span className="tech-item">Tailwind CSS</span></Tooltip>
                  </div>
                </div>
                <div className="tech-category-row">
                  <h3 className="tech-cat-inline-title">Backend</h3>
                  <div className="tech-list-inline">
                    <Tooltip label="Node.js" side="top"><span className="tech-item">Node.js</span></Tooltip>
                    <Tooltip label="PostgresSQL" side="top"><span className="tech-item">PostgresSQL</span></Tooltip>
                    <Tooltip label="MongoDB" side="top"><span className="tech-item">MongoDB</span></Tooltip>
                    <Tooltip label="Supabase" side="top"><span className="tech-item">Supabase</span></Tooltip>
                  </div>
                </div>
                <div className="tech-category-row">
                  <h3 className="tech-cat-inline-title">DevOps</h3>
                  <div className="tech-list-inline">
                    <Tooltip label="DigitalOcean" side="top"><span className="tech-item">DigitalOcean</span></Tooltip>
                    <Tooltip label="AWS" side="top"><span className="tech-item">AWS</span></Tooltip>
                    <Tooltip label="Docker" side="top"><span className="tech-item">Docker</span></Tooltip>
                    <Tooltip label="Github" side="top"><span className="tech-item">Github</span></Tooltip>
                  </div>
                </div>
              </>
            )}
          </TooltipGroup>
        </section>

        <section className="experiences-section">
          <h2 className="section-title">Experience</h2>
          <div className="list-group">
            {experienceContent}
          </div>
        </section>
      </a.div>

      <a.section ref={(el) => { sectionRefs.current[1] = el; }} data-revealed={ready && revealedSections[1] ? 'true' : 'false'} className="projects-section" style={sectionSprings[1]}>
        <div className="section-header-row">
          <h2 className="section-title">Projects</h2>
          <SpringButton onClick={(e) => { e.currentTarget.blur(); setCmdkSelected(0); setCmdkPage('projects'); setCmdkOpen(true); }} className="view-all-btn">
            View All <ChevronRight className="view-all-icon" size={14} />
          </SpringButton>
        </div>
        <div className="two-col">
          {projectsContent}
        </div>
      </a.section>

      <a.div ref={(el) => { sectionRefs.current[2] = el; }} data-revealed={ready && revealedSections[2] ? 'true' : 'false'} className="two-col" style={sectionSprings[2]}>
        <section className="certifications-section">
          <div className="section-header-row">
            <h2 className="section-title">Certifications</h2>
            <SpringButton onClick={(e) => { e.currentTarget.blur(); setCmdkPage('certs'); setCmdkOpen(true); }} className="view-all-btn">
              View All <ChevronRight className="view-all-icon" size={14} />
            </SpringButton>
          </div>
          <div className="list-group">
            {certificatesContent}
          </div>
        </section>

        <section className="social-links-section">
          <h2 className="section-title">Social Links</h2>
          <div className="list-group">
            {socialLinks.map((link) => {
              const isMail = link.url.startsWith('mailto:');
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target={isMail ? undefined : '_blank'}
                  rel={isMail ? undefined : 'noreferrer'}
                  style={{ textDecoration: 'none' }}
                >
                  <div className="list-item-row">
                    <img src={`/socials/${link.icon}.svg`} alt={link.name} className="item-image" />
                    <div className="item-text-group">
                      <h3 className="item-title">{link.name}</h3>
                      <p className="item-subtitle">{link.subtitle || ''}</p>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      </a.div>

      <a.footer ref={(el) => { sectionRefs.current[3] = el; }} data-revealed={ready && revealedSections[3] ? 'true' : 'false'} className="footer" style={sectionSprings[3]}>
        © 2026 Rovic Rodriguez. All rights reserved.
      </a.footer>

      {modalTransition((style, item) => 
        item && (
          <ProjectModal
            project={item}
            onClose={() => setSelectedProject(null)}
            style={{ ...style, pointerEvents: selectedProject === item ? 'auto' : 'none' }}
          />
        )
      )}

      {previewCert && previewCert.image_url && (
        <CertPreviewModal
          imageUrl={getOptimizedUrl(previewCert.image_url, 1000, 800, 85, 'contain')}
          credentialUrl={previewCert.url}
          name={previewCert.name}
          issuer={previewCert.issuer}
          onClose={() => setPreviewCert(null)}
        />
      )}

      <CommandPalette
        onChangeSearch={(value: string) => {
          setCmdkSearch(value);
          setCmdkSelected(0);
        }}
        onChangeOpen={(open: boolean) => {
          setCmdkOpen(open);
          if (!open) {
            setTimeout(() => setCmdkPage('root'), 300);
            setCmdkSearch('');
            setCmdkSelected(0);
          }
        }}
        selected={cmdkSelected}
        onChangeSelected={setCmdkSelected}
        search={cmdkSearch}
        isOpen={cmdkOpen}
        page={cmdkPage}
      >
        <CommandPalette.Page id="root">
          <CommandPalette.List heading="Navigation">
            <CommandPalette.ListItem
              index={0}
              onClick={() => { setCmdkSelected(0); setCmdkPage('projects'); }}
            >
              Search Projects
            </CommandPalette.ListItem>
            <CommandPalette.ListItem
              index={1}
              onClick={() => setCmdkPage('certs')}
            >
              Search Certifications
            </CommandPalette.ListItem>
          </CommandPalette.List>
        </CommandPalette.Page>

        <CommandPalette.Page id="projects">
          <div className="cmdk-projects-page">
            <ProjectPreviewCard project={previewProject} />
            {filteredProjects.length > 0 && (
              <h4 className="cmdk-projects-heading px-3.5 text-gray-500 text-sm font-medium">
                Projects
              </h4>
            )}
            <div className="cmdk-projects-list-scroll" data-testid="cmdk-projects-list-scroll">
              {filteredProjects.length ? (
                filteredProjects.map((list) => (
                  <CommandPalette.List key={list.id}>
                    {list.items.map(({ id, ...rest }) => {
                      const index = getItemIndex(filteredProjects, id);
                      return (
                        <CommandPalette.ListItem
                          key={id}
                          index={index}
                          showType={false}
                          onMouseEnter={() => { if (index !== cmdkSelected) setCmdkSelected(index); }}
                          onMouseMove={() => { if (index !== cmdkSelected) setCmdkSelected(index); }}
                          {...rest}
                        />
                      );
                    })}
                  </CommandPalette.List>
                ))
              ) : (
                <CommandPalette.FreeSearchAction />
              )}
            </div>
          </div>
        </CommandPalette.Page>

        <CommandPalette.Page id="certs">
          {filteredCerts.length ? (
            filteredCerts.map((list) => (
              <CommandPalette.List key={list.id} heading={list.heading}>
                {list.items.map(({ id, ...rest }) => (
                  <CommandPalette.ListItem
                    key={id}
                    index={getItemIndex(filteredCerts, id)}
                    {...rest}
                  />
                ))}
              </CommandPalette.List>
            ))
          ) : (
            <CommandPalette.FreeSearchAction />
          )}
        </CommandPalette.Page>
      </CommandPalette>
      </a.div>
      <button
        type="button"
        className={`scroll-hint-btn${showScrollHint ? ' is-visible' : ''}`}
        onClick={handleScrollToNextSection}
        aria-label="Scroll to next section"
        aria-hidden={!showScrollHint}
        tabIndex={showScrollHint ? 0 : -1}
      >
        <ChevronDown size={18} aria-hidden="true" />
      </button>
    </>
  );
};

const PROJECTS_FALLBACK: Project[] = [
  {
    id: 'smart-cafe', title: 'Smart Cafe', role: 'Lead Project Developer',
    desc: 'A Full-Fledged Cafe E-Commerce System and powered by a Messenger Chatbot for Blessings Cafe',
    fullDesc: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip',
    tags: ['React', 'Typescript', 'Supabase'], images: [], websiteUrl: '#', sourceUrl: '#'
  },
  {
    id: 'fretmojo', title: 'FretMojo', role: 'Developed Capstone Project',
    desc: 'A guitar-maintenance booking management system for Fret Mojo',
    fullDesc: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip',
    tags: ['React', 'Typescript', 'Node.js'], images: [], websiteUrl: '#',
  },
  {
    id: 'hiwaga', title: 'Hiwaga Hackath0n', role: 'School Project',
    desc: 'Reservation prototype form for Hackathon participants',
    fullDesc: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip',
    tags: ['Javascript', 'React'], images: [], sourceUrl: '#'
  },
  {
    id: 'score', title: 'S-CORE', role: 'Co-Developed Capstone Project',
    desc: 'Job Request Management System for the Strategic Communications Office of De La Salle University - Dasmarinas',
    fullDesc: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip',
    tags: ['React', 'Tailwind CSS', 'PostgresSQL'], images: [],
  }
];

export default Home;
