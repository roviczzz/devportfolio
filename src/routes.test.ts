import { describe, it, expect, vi } from 'vitest';
import { isValidElement } from 'react';
import type { ReactNode } from 'react';

vi.mock('./utils/supabase', () => ({
  supabase: {
    from: vi.fn(),
    auth: {
      getSession: vi.fn(() => Promise.resolve({ data: { session: null } })),
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
    },
    storage: { from: vi.fn() },
  },
}));

import routes from './routes';
import Home from './pages/Home';
import AdminLogin from './pages/admin/Login';
import DashboardLayout from './pages/admin/DashboardLayout';
import ProtectedRoute from './components/admin/ProtectedRoute';
import AdminOverview from './pages/admin/AdminOverview';
import AdminExperiences from './pages/admin/AdminExperiences';
import AdminTechStack from './pages/admin/AdminTechStack';
import AdminCertificates from './pages/admin/AdminCertificates';
import AdminAbout from './pages/admin/AdminAbout';
import AdminWidgets from './pages/admin/AdminWidgets';
import AdminProjects from './pages/admin/AdminProjects';
import AdminResume from './pages/admin/AdminResume';
import AdminSocialLinks from './pages/admin/AdminSocialLinks';

const elementType = (element: ReactNode): unknown => {
  if (!isValidElement(element)) throw new Error('Expected a valid React element');
  return element.type;
};

describe('route map integrity', () => {
  it('declares exactly 3 top-level routes', () => {
    expect(routes).toHaveLength(3);
  });

  it('maps / to the Home page', () => {
    const root = routes.find((r) => r.path === '/');
    expect(root).toBeDefined();
    expect(elementType(root?.element)).toBe(Home);
  });

  it('maps /admin/login to the AdminLogin page', () => {
    const login = routes.find((r) => r.path === '/admin/login');
    expect(login).toBeDefined();
    expect(elementType(login?.element)).toBe(AdminLogin);
  });

  it('wraps /admin with ProtectedRoute around DashboardLayout', () => {
    const admin = routes.find((r) => r.path === '/admin');
    expect(admin).toBeDefined();
    if (!admin) throw new Error('missing /admin route');

    const element = admin.element;
    if (!isValidElement<{ children?: ReactNode }>(element)) {
      throw new Error('/admin is not a valid React element');
    }
    expect(element.type).toBe(ProtectedRoute);
    expect(elementType(element.props.children)).toBe(DashboardLayout);
  });

  it('declares all 9 admin children (index + 8 named)', () => {
    const admin = routes.find((r) => r.path === '/admin');
    expect(admin?.children).toHaveLength(9);

    const children = admin?.children ?? [];
    const indexPath = children.find((c) => c.index);
    expect(indexPath).toBeDefined();
    expect(elementType(indexPath?.element)).toBe(AdminOverview);

    const named = children
      .filter((c) => c.path)
      .map((c) => c.path)
      .sort();
    expect(named).toEqual([
      'about',
      'certificates',
      'experiences',
      'projects',
      'resume',
      'social-links',
      'tech-stack',
      'widgets',
    ]);
  });

  it('maps each named admin child to its page component', () => {
    const admin = routes.find((r) => r.path === '/admin');
    const children = admin?.children ?? [];
    const byPath = new Map<string | undefined, ReactNode>();
    for (const child of children) {
      byPath.set(child.path, child.element);
    }

    const expectations: Array<[string, unknown]> = [
      ['experiences', AdminExperiences],
      ['tech-stack', AdminTechStack],
      ['certificates', AdminCertificates],
      ['about', AdminAbout],
      ['widgets', AdminWidgets],
      ['projects', AdminProjects],
      ['resume', AdminResume],
      ['social-links', AdminSocialLinks],
    ];

    for (const [path, component] of expectations) {
      expect(elementType(byPath.get(path))).toBe(component);
    }
  });
});
