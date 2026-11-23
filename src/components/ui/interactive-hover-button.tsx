import { forwardRef } from 'react';
import type { AnchorHTMLAttributes } from 'react';
import { ArrowRight } from 'lucide-react';

interface InteractiveHoverButtonProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> {
  text?: string;
}

// Rendered as an anchor so links (e.g. mailto) keep their native behaviour.
const InteractiveHoverButton = forwardRef<HTMLAnchorElement, InteractiveHoverButtonProps>(
  ({ text = 'Button', className = '', ...props }, ref) => (
    <a ref={ref} className={`interactive-hover-button ${className}`.trim()} {...props}>
      <span className="ihb-label">{text}</span>
      <span className="ihb-hover-label" aria-hidden="true">
        <span>{text}</span>
        <ArrowRight size={13} />
      </span>
      <span className="ihb-fill" aria-hidden="true" />
    </a>
  ),
);

InteractiveHoverButton.displayName = 'InteractiveHoverButton';

export { InteractiveHoverButton };
