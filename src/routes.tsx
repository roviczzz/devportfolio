import type { RouteObject } from 'react-router';
import Home from './pages/Home';
import About from './pages/About';

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/about',
    element: <About />,
  },
];

export default routes;