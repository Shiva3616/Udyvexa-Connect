import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './assets/styles/tokens.css';
import './assets/styles/global.css';
import './assets/styles/dashboard.css';
import './assets/styles/themes.css';
import './assets/styles/login.css';
import './assets/styles/enhancements.css';
import './assets/styles/responsive.css';
import App from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
