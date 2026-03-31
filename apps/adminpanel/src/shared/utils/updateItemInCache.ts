import { queryClient } from '../lib';
import type { Meta } from '../types';

export function updateItemInCache<DataType>({ itemId, queryKey, data }: { itemId: string; queryKey: string; data?: DataType | any }) {
  queryClient
    .getQueryCache()
    .findAll({ queryKey: [queryKey] })
    .forEach(query => {
      // If the query is for a single item (e.g., by ID), we update it directly
      const isIdQuery = query.queryKey[1] !== null && typeof query.queryKey[1] === 'object' && 'id' in query.queryKey[1];
      if (isIdQuery) {
        queryClient.setQueryData(query.queryKey, (oldData: DataType | any) => ({ ...oldData, ...data }));
      }
      // For queries that return an array of items, we need to update the specific item
      queryClient.setQueryData(query.queryKey, (oldData: { meta: Meta; [queryKey]: DataType[] } | any) => {
        if (!oldData?.[queryKey]) return oldData;
        return {
          ...oldData,
          [queryKey]: oldData[queryKey].map((item: DataType | any) => (item.id === itemId || item._id === itemId ? { ...item, ...data } : item)),
        };
      });
    });
}
