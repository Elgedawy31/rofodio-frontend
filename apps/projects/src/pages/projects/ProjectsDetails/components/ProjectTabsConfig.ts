import { lazy } from "react";

// Lazy load tab components
const Overview = lazy(() => import("./overviewTab/OverViewTab.tsx"));
const Jobs = lazy(() => import("./jobsTab/JobsTab.tsx"));
const Tasks = lazy(() => import("./tasksTab/Tasks.tsx"));
const Media = lazy(() => import("./mediatab/Media.tsx"));
const Files = lazy(() => import("./filesTab/Files.tsx"));
const Team = lazy(() => import("./teamTab/TeamTab.tsx"));
const Accounting = lazy(() => import("./accountingTab/AccountingTab.tsx"));
const Warranty = lazy(() => import("./warrentyTab/WarrantlyTab.tsx"));
const ProjectLogs = lazy(() => import("./ProjectLogsTab/ProjectLogTabs.tsx"));
const FlowChartTab = lazy(() => import("./flowChartTab/FlowChartTab.tsx"));

export interface TabConfig {
  id: string;
  label: string;
  component: React.LazyExoticComponent<React.ComponentType<any>>;
}

export const tabsConfig: TabConfig[] = [
  {
    id: "overview",
    label: "Overview",
    component: Overview,
  },
  {
    id: "jobs",
    label: "Jobs",
    component: Jobs,
  },
  {
    id: "team",
    label: "Team",
    component: Team,
  },
  // {
  //   id: "comms",
  //   label: "Communication",
  //   component: Comments,
  // },
  {
    id: "task",
    label: "Task",
    component: Tasks,
  },
  {
    id: "media",
    label: "Media",
    component: Media,
  },
  {
    id: "files",
    label: "Files",
    component: Files,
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
  {
    id: "all-activity",
    label: "Project Logs",
    component: ProjectLogs,
  },
  {
    id: "flow-chart",
    label: "Flowcharts",
    component: FlowChartTab,
  },
];

// Helper function to get component by tab ID
export const getTabComponent = (tabId: string) => {
  const tab = tabsConfig.find((t) => t.id === tabId);
  return tab?.component;
};
