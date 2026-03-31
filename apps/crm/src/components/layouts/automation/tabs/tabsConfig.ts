import { lazy } from "react";

// Lazy load tab components
const MilestonesTable = lazy(() => import("@/pages/automation/components/MilestonesTable"));
const StatusTable = lazy(() => import("@/pages/automation/components/StatusTable"));
const CategoriesTable = lazy(() => import("@/pages/automation/components/CategoriesTable"));
const ProceduresTable = lazy(() => import("@/pages/automation/components/ProceduresTable"));
const TagsTable = lazy(() => import("@/pages/automation/components/TagsTable"));
const SequencesTable = lazy(() => import("@/pages/automation/components/SequencesTable"));

export interface TabConfig {
  id: string;
  label: string;
  component: React.LazyExoticComponent<React.ComponentType<any>>;
}

export const tabsConfig: TabConfig[] = [
  {
    id: "procedures",
    label: "Procedures",
    component: ProceduresTable,
  },
  {
    id: "sequences",
    label: "Sequences",
    component: SequencesTable,
  },
  {
    id: "tags",
    label: "Tags",
    component: TagsTable,
  },
  {
    id: "milestones",
    label: "Milestones",
    component: MilestonesTable,
  },
  {
    id: "status",
    label: "Status",
    component: StatusTable,
  },
  {
    id: "categories",
    label: "Categories",
    component: CategoriesTable,
  },
];

// Helper function to get component by tab ID
export const getTabComponent = (tabId: string) => {
  const tab = tabsConfig.find((t) => t.id === tabId);
  return tab?.component;
};
