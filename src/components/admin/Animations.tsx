import { useEffect, useState, type ReactNode } from 'react';
import { useSpring, a } from 'react-spring';

export function FadeInUp({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const [show, setShow] = useState(false);
  useEffect(() => { setShow(true); }, []);
  const spring = useSpring({
    opacity: show ? 1 : 0,
    transform: show ? 'translateY(0)' : 'translateY(20px)',
    delay,
    config: { tension: 400, friction: 22 },
  });
  return <a.div style={spring}>{children}</a.div>;
}

export function SlideDown({ children, visible }: { children: ReactNode; visible: boolean }) {
  const spring = useSpring({
    opacity: visible ? 1 : 0,
    maxHeight: visible ? 1200 : 0,
    transform: visible ? 'translateY(0)' : 'translateY(-12px)',
    config: { tension: 260, friction: 28 },
    overflow: 'hidden',
  });
  return <a.div style={spring}>{children}</a.div>;
}

export function StaggerList({ children }: { children: ReactNode }) {
  return (
    <div>
      {Array.isArray(children) ? (children as ReactNode[]).map((child, i) => (
        <FadeInUp key={i} delay={i * 40}>{child}</FadeInUp>
      )) : children}
    </div>
  );
}

export function StatCard({ children }: { children: ReactNode }) {
  const [show, setShow] = useState(false);
  useEffect(() => { setShow(true); }, []);
  const spring = useSpring({
    opacity: show ? 1 : 0,
    transform: show ? 'scale(1)' : 'scale(0.92)',
    config: { tension: 200, friction: 20 },
  });
  return <a.div style={spring} className="admin-stat-card">{children}</a.div>;
}
