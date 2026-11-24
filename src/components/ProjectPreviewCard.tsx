import { useSpring, a } from '@react-spring/web';
import { getOptimizedUrl } from '../utils/images';
import { prefersReducedMotion } from '../utils/preview';
import { getCoverImageStyle } from './admin/bannerPositionHelpers';
import type { Project } from './ProjectModal';

interface ProjectPreviewCardProps {
  project: Project | null;
}

/**
 * The card is mounted whenever a project is active so animation state can never
 * leave the slot blank; the spring only replays the slide/fade on project change.
 */
const ProjectPreviewCard: React.FC<ProjectPreviewCardProps> = ({ project }) => {
  const reduced = prefersReducedMotion();
  const id = project?.id ?? null;

  const [style] = useSpring(
    () => ({
      from: { opacity: reduced ? 1 : 0, y: reduced ? 0 : -12 },
      to: { opacity: 1, y: 0 },
      reset: true,
      immediate: reduced,
      config: { tension: 320, friction: 28 },
    }),
    [id, reduced]
  );

  const cover = project?.images?.find((src) => !!src);

  return (
    <div className="cmdk-preview-slot" aria-live="polite">
      {project && (
        <a.div
          className="cmdk-preview-card"
          data-testid="project-preview-card"
          style={{
            opacity: style.opacity,
            transform: style.y.to((y) => `translate3d(0, ${y}px, 0)`),
          }}
        >
          {cover && (
            <div className="cmdk-preview-cover-wrap">
              <img
                className="cmdk-preview-cover"
                src={getOptimizedUrl(cover, 240)}
                alt=""
                style={getCoverImageStyle(project.cover_position)}
                decoding="async"
              />
            </div>
          )}
          <div className="cmdk-preview-body">
            <span className="cmdk-preview-title">{project.title}</span>
            <span className="cmdk-preview-desc">{project.desc}</span>
            {project.tags?.length > 0 && (
              <div className="cmdk-preview-tags">
                {project.tags.map((tag) => (
                  <span key={tag} className="cmdk-preview-tag">{tag}</span>
                ))}
              </div>
            )}
          </div>
        </a.div>
      )}
    </div>
  );
};

export default ProjectPreviewCard;
