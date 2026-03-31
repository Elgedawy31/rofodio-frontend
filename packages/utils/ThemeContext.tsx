import React, { createContext, useContext, useEffect } from "react";
import { initializePrimaryColor } from "./Utils";

const ThemeContext = createContext({
    currentTheme: "light",
    changeCurrentTheme: (newTheme: string) => { newTheme },
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const persistedTheme = localStorage.getItem("theme");
    const [theme, setTheme] = React.useState(persistedTheme || "light");

    const changeCurrentTheme = (newTheme: string) => {
        setTheme(newTheme);
        localStorage.setItem("theme", newTheme);
    };

    useEffect(() => {
        // Initialize primary color theme
        initializePrimaryColor();

        // Handle light/dark mode
        document.documentElement.classList.add("[&_*]:!transition-none");
        if (theme === "light") {
            document.documentElement.classList.remove("dark");
            document.documentElement.style.colorScheme = "light";
        } else {
            document.documentElement.classList.add("dark");
            document.documentElement.style.colorScheme = "dark";
        }

        const transitionTimeout = setTimeout(() => {
            document.documentElement.classList.remove("[&_*]:!transition-none");
        }, 1);

        return () => clearTimeout(transitionTimeout);
    }, [theme]);


    return (
        <ThemeContext.Provider value={{ currentTheme: theme, changeCurrentTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export const useThemeProvider = () => useContext(ThemeContext);

export default ThemeProvider;
