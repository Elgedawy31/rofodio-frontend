import { lazy } from "react";

// Lazy load tab components

const Tasks = lazy(() => import("./TaskTab/TaskTab"));
const Accounting = lazy(
  () => import("./AccountingTab/AccountingTab")
);
const Warranty = lazy(() => import("./WarrentyTab/WarrantyTab"));

export interface TabConfig {
  id: string;
  label: string;
  component: React.LazyExoticComponent<React.ComponentType<any>>;
}

export const tabsConfig: TabConfig[] = [
  {
    id: "tasks",
    label: "Tasks",
    component: Tasks,
  },
  {
    id: "accounting",
    label: "Accounting",
    component: Accounting,
  },
  {
    id: "warranty",
    label: "Warranty",
    component: Warranty,
  },
];

// Helper function to get component by tab ID
export const getTabComponent = (tabId: string) => {
  const tab = tabsConfig.find((t) => t.id === tabId);
  return tab?.component;
};
