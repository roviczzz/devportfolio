import React, { useState } from 'react';
import { Globe, Github, ArrowLeft } from 'lucide-react';
import { getOptimizedUrl } from '../utils/images';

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
}

const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  if (!project) return null;

  const allImages = project.images.filter(Boolean);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-body">
          {allImages.length > 0 && (
            <div className="modal-images">
              {allImages[activeIdx] && (
                <div className="modal-images-left">
                  <img src={getOptimizedUrl(allImages[activeIdx], 600, 340)} alt="Main" className="modal-img-main" loading="lazy" decoding="async" />
                </div>
              )}
              {allImages.length > 1 && (
                <div className="modal-images-right">
                  {allImages.map((img, idx) => (
                    idx !== activeIdx && (
                      <img key={idx} src={getOptimizedUrl(img, 280, 210)} alt={`Sub ${idx + 1}`} className="modal-img-sub"
                        onClick={() => setActiveIdx(idx)}
                        style={{ cursor: 'pointer' }}
                        loading="lazy" decoding="async"
                      />
                    )
                  ))}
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
          {project.websiteUrl && (
            <a href={project.websiteUrl} target="_blank" rel="noreferrer" className="modal-menu-item">
              <span className="modal-menu-label">Website</span>
              <Globe className="modal-menu-icon" size={20} />
            </a>
          )}
          {project.sourceUrl && (
            <a href={project.sourceUrl} target="_blank" rel="noreferrer" className="modal-menu-item">
              <span className="modal-menu-label">Source Code</span>
              <Github className="modal-menu-icon" size={20} />
            </a>
          )}
          <button className="modal-menu-item" onClick={onClose}>
            <span className="modal-menu-label">Back</span>
            <ArrowLeft className="modal-menu-icon" size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectModal;