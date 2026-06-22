import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Globe, Github, ArrowLeft } from 'lucide-react';
import { useSpring, animated } from '@react-spring/web';
import { getOptimizedUrl } from '../utils/images';

const IOSSpinner = () => (
  <svg viewBox="0 0 100 100" style={{ width: 40, height: 40, animation: 'ios-spin 1s steps(12) infinite' }}>
    <g transform="translate(50 50)">
      {[...Array(12)].map((_, i) => (
        <line
          key={i}
          y1="17"
          y2="29"
          stroke="#999"
          strokeWidth="8"
          strokeLinecap="round"
          transform={`rotate(${i * 30})`}
          opacity={0.1 + (i / 12) * 0.9}
        />
      ))}
    </g>
    <style>
      {`@keyframes ios-spin { 100% { transform: rotate(360deg); } }`}
    </style>
  </svg>
);

export interface Project {
  id: string;
  title: string;
  role: string;
  desc: string;
  fullDesc: string;
  tags: string[];
  images: string[]; // [main, sub1, sub2, sub3]
  websiteUrl?: string;
  sourceUrl?: string;
}

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
  style?: any; // eslint-disable-line @typescript-eslint/no-explicit-any
}

const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose, style }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [loadedUrls, setLoadedUrls] = useState<Set<string>>(new Set());
  const [showHint, setShowHint] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  const [isExpanded, setIsExpanded] = useState(false);

  const currentUrl = project ? getOptimizedUrl(project.images.filter(Boolean)[activeIdx], 800, 450, 75, 'contain') : '';
  const expandedUrl = project ? getOptimizedUrl(project.images.filter(Boolean)[activeIdx], 1920, 1080, 85, 'contain') : '';
  const isLoaded = loadedUrls.has(currentUrl);

  const expandSpring = useSpring({
    opacity: isExpanded ? 1 : 0,
    transform: isExpanded ? 'scale(1)' : 'scale(0.95)',
    pointerEvents: isExpanded ? ('auto' as const) : ('none' as const),
    config: { tension: 300, friction: 25 },
  });

  const hintSpring = useSpring({
    opacity: showHint ? 1 : 0,
    transform: showHint ? 'translateX(-50%) translateY(0px)' : 'translateX(-50%) translateY(10px)',
    config: { tension: 300, friction: 20 },
  });

  const [prevIdx, setPrevIdx] = useState(activeIdx);
  let shouldReset = false;
  if (prevIdx !== activeIdx) {
    shouldReset = true;
    setPrevIdx(activeIdx);
  }

  const imgSpring = useSpring({
    from: { opacity: 0, transform: 'scale(0.98)' },
    to: { opacity: isLoaded ? 1 : 0, transform: isLoaded ? 'scale(1)' : 'scale(0.98)' },
    config: { tension: 250, friction: 20 },
    reset: shouldReset
  });

  useEffect(() => {
    if (!project) return;
    
    // Lock background scroll
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = 'hidden';

    // Check if content scrolls
    const timer = setTimeout(() => {
      if (bodyRef.current && bodyRef.current.scrollHeight > bodyRef.current.clientHeight) {
        setShowHint(true);
        setTimeout(() => setShowHint(false), 3000);
      }
    }, 150);

    return () => {
      document.body.style.overflow = originalStyle;
      clearTimeout(timer);
    };
  }, [project]);

  if (!project) return null;

  const allImages = project.images.filter(Boolean);

  return createPortal(
    <animated.div className="modal-overlay" onClick={onClose} style={{ opacity: style?.opacity, pointerEvents: style?.pointerEvents }}>
      <animated.div className="modal-content" onClick={(e) => e.stopPropagation()} style={style}>
        <div className="modal-body" ref={bodyRef} onScroll={() => showHint && setShowHint(false)}>
          {allImages.length > 0 && (
            <div className="modal-images">
              {allImages[activeIdx] && (
                <div style={{ position: 'relative', width: '100%', height: '280px', background: '#f5f5f7', borderRadius: '8px', overflow: 'hidden' }}>
                  {!isLoaded && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <IOSSpinner />
                    </div>
                  )}
                  <animated.img 
                    src={currentUrl} 
                    alt="Main" 
                    className="modal-img-main" 
                    fetchPriority="high" 
                    decoding="async"
                    onClick={() => setIsExpanded(true)}
                    onLoad={() => setLoadedUrls(prev => new Set(prev).add(currentUrl))}
                    style={{ ...imgSpring, position: 'relative', zIndex: 1, cursor: 'zoom-in' }}
                  />
                </div>
              )}
              {allImages.length > 1 && (
                <div className="modal-thumbnails">
                  {allImages.map((img, idx) => {
                    if (idx === activeIdx) return null;
                    const thumbUrl = getOptimizedUrl(img, 240, 180, 60, 'contain');
                    const isThumbLoaded = loadedUrls.has(thumbUrl);
                    return (
                      <div key={idx} className="modal-thumb-wrapper"
                        onClick={() => setActiveIdx(idx)}
                      >
                        <img 
                          src={thumbUrl} 
                          alt={`Sub ${idx + 1}`} 
                          className="modal-img-sub"
                          onLoad={() => setLoadedUrls(prev => new Set(prev).add(thumbUrl))}
                          style={{ opacity: isThumbLoaded ? 1 : 0 }}
                          loading="lazy" decoding="async"
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
          
          <div className="modal-info">
            <h2 className="modal-title">{project.title}</h2>
            <p className="modal-subheader">{project.role}</p>
            <p className="modal-desc">{project.fullDesc}</p>
            
            <div className="modal-tags">
              {project.tags.map((tag) => (
                <span key={tag} className="modal-tag">{tag}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="modal-menu">
          <animated.div className="modal-scroll-hint" style={hintSpring}>Scroll for more ↓</animated.div>
          {project.websiteUrl && (
            <a href={project.websiteUrl} target="_blank" rel="noreferrer" className="modal-menu-item">
              <Globe className="modal-menu-icon" size={20} />
              <span className="modal-menu-label">Website</span>
            </a>
          )}
          {project.sourceUrl && (
            <a href={project.sourceUrl} target="_blank" rel="noreferrer" className="modal-menu-item">
              <Github className="modal-menu-icon" size={20} />
              <span className="modal-menu-label">Source Code</span>
            </a>
          )}
          <button className="modal-menu-item modal-menu-back" onClick={onClose}>
            <ArrowLeft className="modal-menu-icon" size={20} />
            <span className="modal-menu-label">Back</span>
          </button>
        </div>
      </animated.div>

      <animated.div
        style={{
          ...expandSpring,
          position: 'fixed',
          inset: 0,
          zIndex: 9999,
          backgroundColor: 'rgba(0, 0, 0, 0.9)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'zoom-out'
        }}
        onClick={(e) => {
          e.stopPropagation();
          setIsExpanded(false);
        }}
      >
        <animated.img
          src={expandedUrl}
          alt="Expanded"
          style={{
            maxWidth: '90vw',
            maxHeight: '90vh',
            objectFit: 'contain',
            borderRadius: '8px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
          }}
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(false);
          }}
        />
      </animated.div>
    </animated.div>,
    document.body
  );
};

export default ProjectModal;