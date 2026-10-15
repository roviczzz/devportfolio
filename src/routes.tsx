import type { RouteObject } from 'react-router';
import Home from './pages/Home';
import AdminLogin from './pages/admin/Login';
import DashboardLayout from './pages/admin/DashboardLayout';
import AdminOverview from './pages/admin/AdminOverview';
import AdminExperiences from './pages/admin/AdminExperiences';
import AdminTechStack from './pages/admin/AdminTechStack';
import AdminCertificates from './pages/admin/AdminCertificates';
import AdminAbout from './pages/admin/AdminAbout';
import AdminWidgets from './pages/admin/AdminWidgets';
import AdminProjects from './pages/admin/AdminProjects';
import AdminResume from './pages/admin/AdminResume';
import AdminSocialLinks from './pages/admin/AdminSocialLinks';
import ProtectedRoute from './components/admin/ProtectedRoute';

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/admin/login',
    element: <AdminLogin />,
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <AdminOverview /> },
      { path: 'experiences', element: <AdminExperiences /> },
      { path: 'tech-stack', element: <AdminTechStack /> },
      { path: 'certificates', element: <AdminCertificates /> },
      { path: 'about', element: <AdminAbout /> },
      { path: 'widgets', element: <AdminWidgets /> },
      { path: 'projects', element: <AdminProjects /> },
      { path: 'resume', element: <AdminResume /> },
      { path: 'social-links', element: <AdminSocialLinks /> },
    ],
  },
];

export default routes;
