import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App';

import './styles/index.css'; 

const rootElement = document.getElementById('app');

if (!rootElement) {
  throw new Error("Elemento com id 'app' não encontrado no index.html");
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);