export const formatDate = (timestamp?: number | null) => {
  if (!timestamp) return '';
  const date = new Date(timestamp * 1000);
  const formatted = date.toISOString().split('T')[0];
  return formatted;
};
