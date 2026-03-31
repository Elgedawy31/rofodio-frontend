import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter as Router } from 'react-router-dom'
import { Provider } from 'react-redux'
import store from './store/store'
import App from './App.js'
import './index.css'
import { StandaloneThemeProvider } from '@rofodio/utils/standalone-theme-context'

// Check if we're running in standalone mode
const isStandalone = import.meta.env.VITE_STANDALONE === "true";

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <Router>
        {isStandalone ? (
          <StandaloneThemeProvider>
            <App />
          </StandaloneThemeProvider>
        ) : (
          <App />
        )}
      </Router>
    </Provider>
  </React.StrictMode>,
)
