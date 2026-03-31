import React, { createContext, useContext, useState } from "react";

interface AppContextType {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  isMobileExpanded: boolean;
  setIsMobileExpanded: (value: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export default function AppProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);

  return (
    <AppContext.Provider
      value={{ isOpen, setIsOpen, isMobileExpanded, setIsMobileExpanded }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppProvider() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppProvider must be used within a AppProvider");
  }
  return context;
}
