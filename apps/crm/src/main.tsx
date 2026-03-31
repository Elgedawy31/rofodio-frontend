import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter as Router } from "react-router-dom";
import { StandaloneThemeProvider } from "@rofodio/utils/standalone-theme-context";

import App from "./App";

// Import styles
import "@/css/flow.css";

// Check if we're running in standalone mode
const isStandalone = import.meta.env.VITE_STANDALONE === "true";

ReactDOM.createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <Router>
            {isStandalone ? (
                <StandaloneThemeProvider>
                    <App />
                </StandaloneThemeProvider>
            ) : (
                <App />
            )}
        </Router>
    </StrictMode>
);
