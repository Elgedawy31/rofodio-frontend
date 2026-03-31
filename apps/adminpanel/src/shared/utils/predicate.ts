import type { Query } from '@tanstack/react-query';

export const predicate = ({ query, key, id }: { query: Query; key: string; id?: string }) => {
  const queryKeyPart = Array.isArray(query.queryKey) ? query.queryKey[1] : undefined;
  const queryKey = Array.isArray(query.queryKey) ? (query.queryKey[0] as string) : '';

  const isTrue =
    (queryKey === key && queryKeyPart !== 'object') ||
    (queryKey === key && queryKeyPart === 'object' && 'id' in queryKeyPart) ||
    queryKey === `${key}/${id}` ||
    (queryKey === key && queryKeyPart && typeof queryKeyPart === 'object' && queryKeyPart !== null && 'page' in queryKeyPart);

  return isTrue;
};
