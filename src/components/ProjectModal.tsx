import React from 'react';
import { Globe, Github, ArrowLeft } from 'lucide-react';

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
  if (!project) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-body">
          <div className="modal-images">
            <div className="modal-images-left">
              {project.images[0] ? (
                <img src={project.images[0]} alt="Main" className="modal-img-main" />
              ) : (
                <div className="modal-img-placeholder main"></div>
              )}
            </div>
            <div className="modal-images-right">
              {[1, 2, 3].map((idx) => (
                project.images[idx] ? (
                  <img key={idx} src={project.images[idx]} alt={`Sub ${idx}`} className="modal-img-sub" />
                ) : (
                  <div key={idx} className="modal-img-placeholder sub"></div>
                )
              ))}
            </div>
          </div>
          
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