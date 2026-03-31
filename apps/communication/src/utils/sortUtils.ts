interface SortConfig {
  key: string | null;
  direction: "asc" | "desc" | null;
}

interface SortingRule<T> {
  getValue: (item: T) => any;
}

export const createSortConfig = (
  key: string,
  currentConfig: SortConfig
): SortConfig => {
  let direction: "asc" | "desc" | null = "asc";
  if (currentConfig.key === key) {
    if (currentConfig.direction === "asc") {
      direction = "desc";
    } else {
      return { key: null, direction: null };
    }
  }
  return { key, direction };
};

export const sortData = <T>(
  data: T[] | null | undefined,
  sortConfig: SortConfig,
  sortingRules: Record<string, SortingRule<T>>
): T[] => {
  if (!sortConfig.key || !data) return data || [];

  return [...data].sort((a, b) => {
    const { getValue } =
      (sortConfig.key ? sortingRules[sortConfig.key] : {}) || {};
    if (!getValue) return 0;

    const aValue = getValue(a);
    const bValue = getValue(b);

    if (aValue < bValue) {
      return sortConfig.direction === "asc" ? -1 : 1;
    }
    if (aValue > bValue) {
      return sortConfig.direction === "asc" ? 1 : -1;
    }
    return 0;
  });
};
