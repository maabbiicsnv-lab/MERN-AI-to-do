import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from '@tanstack/react-query';
import { todosApi, type ListParams } from '../lib/api';
import type { Todo } from '../types/todo';

export const todosKeys = {
  all: ['todos'] as QueryKey,
  list: (params: ListParams) => ['todos', 'list', params] as QueryKey,
};

export function useTodos(params: ListParams) {
  return useQuery({
    queryKey: todosKeys.list(params),
    queryFn: () => todosApi.list(params),
    placeholderData: (prev) => prev, // keep previous data while refetching (v5)
  });
}

function useOptimisticList() {
  const qc = useQueryClient();
  const patchAllLists = (updater: (items: Todo[]) => Todo[]) => {
    const snapshots = qc.getQueriesData<{ items: Todo[] }>({ queryKey: todosKeys.all });
    for (const [key, data] of snapshots) {
      if (data?.items) qc.setQueryData(key, { ...data, items: updater(data.items) });
    }
    return snapshots;
  };
  return { qc, patchAllLists };
}

export function useCreateTodo() {
  const { qc } = useOptimisticList();
  return useMutation({
    mutationFn: todosApi.create,
    onSettled: () => void qc.invalidateQueries({ queryKey: todosKeys.all }),
  });
}

export function useToggleTodo() {
  const { qc, patchAllLists } = useOptimisticList();
  return useMutation({
    mutationFn: todosApi.toggle,
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: todosKeys.all });
      const snapshots = patchAllLists((items) =>
        items.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
      );
      return { snapshots };
    },
    onError: (_err, _id, ctx) => {
      ctx?.snapshots.forEach(([key, data]) => qc.setQueryData(key, data));
    },
    onSettled: () => void qc.invalidateQueries({ queryKey: todosKeys.all }),
  });
}

export function useUpdateTodo() {
  const { qc, patchAllLists } = useOptimisticList();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<Pick<Todo, 'title' | 'completed' | 'priority' | 'dueDate'>> }) =>
      todosApi.update(id, patch),
    onMutate: async ({ id, patch }) => {
      await qc.cancelQueries({ queryKey: todosKeys.all });
      const snapshots = patchAllLists((items) =>
        items.map((t) => (t.id === id ? { ...t, ...patch } : t))
      );
      return { snapshots };
    },
    onError: (_err, _vars, ctx) => {
      ctx?.snapshots.forEach(([key, data]) => qc.setQueryData(key, data));
    },
    onSettled: () => void qc.invalidateQueries({ queryKey: todosKeys.all }),
  });
}

export function useDeleteTodo() {
  const { qc, patchAllLists } = useOptimisticList();
  return useMutation({
    mutationFn: todosApi.remove,
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: todosKeys.all });
      const snapshots = patchAllLists((items) => items.filter((t) => t.id !== id));
      return { snapshots };
    },
    onError: (_err, _id, ctx) => {
      ctx?.snapshots.forEach(([key, data]) => qc.setQueryData(key, data));
    },
    onSettled: () => void qc.invalidateQueries({ queryKey: todosKeys.all }),
  });
}
