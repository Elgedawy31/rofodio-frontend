export interface FlowChart {
  id: string;
  title: string;
  description: string;
  project?: {
    id: string;
    name: string;
  };
  thumbnail: {
    name: string;
    url: string;
    size: number;
  };
  tags: string[];
  isFavorite: boolean;
  url: string;
  updatedAt: string | Date;
}

export type ViewMode = "grid" | "list";

export type FilterType = "all" | "favorites" | "recent";
export interface FlowChartCardProps {
  flowChart: FlowChart;
  onView: (flowChart: FlowChart) => void;
  onEdit: (flowChart: FlowChart) => void;
  onDelete: (flowChartId: string) => void;
  onToggleFavorite: (flowChartId: string) => void;
}

export interface FlowChartsGridProps {
  flowCharts: FlowChart[];
  onView: (flowChart: FlowChart) => void;
  onEdit: (flowChart: FlowChart) => void;
  onDelete: (flowChartId: string) => void;
  onToggleFavorite: (flowChartId: string) => void;
}

export interface FlowChartsListProps {
  flowCharts: FlowChart[];
  onView: (flowChart: FlowChart) => void;
  onEdit: (flowChart: FlowChart) => void;
  onDelete: (flowChartId: string) => void;
  onToggleFavorite: (flowChartId: string) => void;
}

export interface FlowChartsHeaderProps {
  onCreateNew: () => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

export interface SearchAndFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  isSearching?: boolean;
}

export interface QuickViewModalProps {
  flowChart: FlowChart;
  isOpen: boolean;
  onClose: () => void;
  onEdit: () => void;
}
