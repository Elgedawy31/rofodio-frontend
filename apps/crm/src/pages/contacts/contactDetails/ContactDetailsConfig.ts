import { lazy } from "react";

// Lazy load tab components

const NotesDocumentsTab = lazy(() => import("./NotesDocumentsTab/NotesDocumentsTab"));
const LocationsTab = lazy(() => import("./LocationsTab/LocationsTab"));
const FinancialTab = lazy(() => import("./FinancialTab/FinancialTab"));

export interface TabConfig {
  id: string;
  label: string;
  component: React.LazyExoticComponent<React.ComponentType<any>>;
}

export const tabsConfig: TabConfig[] = [
  {
    id: "notes&documents",
    label: "Notes & Documents",
    component: NotesDocumentsTab,
  },
  {
    id: "locations",
    label: "Locations",
    component: LocationsTab,
  },
  {
    id: "financialProjects",
    label: "Financial position",
    component: FinancialTab,
  },
];

// Helper function to get component by tab ID
export const getTabComponent = (tabId: string) => {
  const tab = tabsConfig.find((t) => t.id === tabId);
  return tab?.component;
};
