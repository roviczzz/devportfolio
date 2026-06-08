import { useSpring, a } from '@react-spring/web';
import type { ReactNode, MouseEvent, CSSProperties } from 'react';

interface SpringButtonProps {
  children: ReactNode;
  onClick?: (e: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  className?: string;
  style?: CSSProperties;
  href?: string;
  target?: string;
  rel?: string;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}

export default function SpringButton({
  children, onClick, className = '', style = {},
  href, target, rel, disabled, type = 'button',
}: SpringButtonProps) {
  const [{ scale }, api] = useSpring(() => ({ scale: 1, config: { tension: 400, friction: 22 } }));

  const springStyle: CSSProperties = {
    ...style,
    scale: scale as unknown as number,
    display: 'inline-flex',
    alignItems: 'center',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.6 : 1,
    textDecoration: 'none',
  };

  const handleAnim = () => {
    api.start({ scale: 0.92, config: { tension: 600, friction: 18 } });
    setTimeout(() => api.start({ scale: 1, config: { tension: 300, friction: 20 } }), 80);
  };

  if (href && !disabled) {
    return (
      <a.a
        href={href}
        target={target}
        rel={rel}
        className={className}
        style={springStyle}
        onClick={(e: MouseEvent<HTMLAnchorElement>) => {
          handleAnim();
          onClick?.(e);
        }}
      >
        {children}
      </a.a>
    );
  }

  return (
    <a.button
      type={type}
      className={className}
      style={springStyle}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        handleAnim();
        onClick?.(e);
      }}
      disabled={disabled}
    >
      {children}
    </a.button>
  );
}
