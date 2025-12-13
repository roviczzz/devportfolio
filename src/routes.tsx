import type { RouteObject } from 'react-router';
import Home from './pages/Home';
import PrivacyPolicy from './pages/PrivacyPolicy';

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/privacy-policy',
    element: <PrivacyPolicy />,
  },
];

export default routes;