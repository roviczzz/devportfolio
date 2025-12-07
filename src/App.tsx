import { BrowserRouter as Router, useRoutes } from 'react-router-dom';
import routes from './routes';

import './styles/App.css'

function AppRoutes() {
  return useRoutes(routes);
}

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

export default App;
