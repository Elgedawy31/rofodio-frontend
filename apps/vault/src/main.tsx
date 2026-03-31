import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.tsx';
import { StandaloneThemeProvider } from "@rofodio/utils/standalone-theme-context";

const isStandalone = import.meta.env.VITE_STANDALONE === "true";


createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      {isStandalone ? (
        <StandaloneThemeProvider>
          <App />
        </StandaloneThemeProvider>
      ) : (
        <App />
      )}
    </BrowserRouter>
  </StrictMode>
);
