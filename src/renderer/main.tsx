import { createRoot } from 'react-dom/client';
import { AppPage } from './pages/AppPage';
import './styles.css';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root element not found');
}

createRoot(container).render(<AppPage />);
