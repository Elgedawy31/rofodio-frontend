import process from "process";
(window as any).process = process; // fix required for dm video call

import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter as Router } from "react-router-dom";
import App from "./App";
import { StandaloneThemeProvider } from "@rofodio/utils/standalone-theme-context";


// Check if we're running in standalone mode
const isStandalone = import.meta.env.VITE_STANDALONE === "true";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Router>
      {isStandalone ? (
        <StandaloneThemeProvider>
          <App />
        </StandaloneThemeProvider>
      ) : (
        <App />
      )}
    </Router>
  </React.StrictMode>
);
