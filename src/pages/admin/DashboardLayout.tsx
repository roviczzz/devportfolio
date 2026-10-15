import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../../utils/supabase';
import { FadeInUp } from '../../components/admin/Animations';
import { ToastProvider } from '../../components/admin/ToastContext';

const navItems = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/experiences', label: 'Experiences' },
  { to: '/admin/tech-stack', label: 'Tech Stack' },
  { to: '/admin/certificates', label: 'Certificates' },
  { to: '/admin/about', label: 'About' },
  { to: '/admin/widgets', label: 'Widgets' },
  { to: '/admin/projects', label: 'Projects' },
  { to: '/admin/resume', label: 'Resume' },
  { to: '/admin/social-links', label: 'Social Links' },
];

export default function DashboardLayout() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/admin/login');
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <Link to="/admin" className="admin-logo-link">
            <img src="/logo-800x800.png" alt="Logo" className="admin-logo" />
            <h2>Dashboard</h2>
          </Link>
          <Link to="/" className="back-link">&larr; Back to portfolio</Link>
        </div>

        <nav className="admin-nav">
          {navItems.map((item, i) => (
            <FadeInUp key={item.to} delay={i * 30}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`}
              >
                {item.label}
              </NavLink>
            </FadeInUp>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <button onClick={handleLogout} className="admin-btn" style={{ width: '100%', justifyContent: 'center' }}>
            Sign Out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <ToastProvider>
          <Outlet />
        </ToastProvider>
      </main>
    </div>
  );
}
