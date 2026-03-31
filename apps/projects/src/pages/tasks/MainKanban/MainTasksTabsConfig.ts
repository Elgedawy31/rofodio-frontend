import { lazy } from "react";

// Lazy load tab components
const ProjectsTable = lazy(() => import("./projectsTab/ProjectsTable"));
const JobsTable = lazy(() => import("./jobsTab/JobsTable"));

export interface TabConfig {
  id: string;
  label: string;
  component: React.LazyExoticComponent<React.ComponentType<any>>;
}

export const tabsConfig: TabConfig[] = [
  {
    id: "projects",
    label: "Projects",
    component: ProjectsTable,
  },
  {
    id: "jobs",
    label: "Jobs",
    component: JobsTable,
  },
];

// Helper function to get component by tab ID
export const getTabComponent = (tabId: string) => {
  const tab = tabsConfig.find((t) => t.id === tabId);
  return tab?.component;
};
