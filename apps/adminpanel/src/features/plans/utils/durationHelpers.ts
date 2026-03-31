export const formatDurationUnit = (interval: number | undefined, unit: string): string => {
  if (!interval) return unit;
  return interval === 1 ? unit : `${unit}s`;
};
