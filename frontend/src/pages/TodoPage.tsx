import { useMemo } from 'react';
import { ListChecks } from 'lucide-react';
import { useFilterStore } from '../store/useFilterStore';
import { useCreateTodo, useTodos } from '../hooks/useTodos';
import type { ListParams } from '../lib/api';
import { TodoForm } from '../components/TodoForm';
import { FilterBar } from '../components/FilterBar';
import { TodoList, TodoStats } from '../components/TodoList';

export function TodoPage() {
  const { status, priority, search } = useFilterStore();

  const params: ListParams = useMemo(
    () => ({
      ...(status === 'active' ? { completed: 'false' as const } : {}),
      ...(status === 'completed' ? { completed: 'true' as const } : {}),
      ...(priority !== 'all' ? { priority } : {}),
      ...(search.trim() ? { search: search.trim() } : {}),
      sort: '-createdAt',
    }),
    [status, priority, search]
  );

  const { data, isLoading, isError, error, refetch, isFetching } = useTodos(params);
  const createTodo = useCreateTodo();

  return (
    <main className="mx-auto flex min-h-full w-full max-w-2xl flex-col gap-5 px-4 py-8 sm:py-12">
      <header className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500 shadow-lg shadow-indigo-500/30">
          <ListChecks size={22} className="text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">Todo</h1>
          <p className="text-xs text-slate-500">
            MERN · React 19 · Express 5 · MongoDB Atlas
            {isFetching && !isLoading && <span className="ml-2 text-indigo-400">syncing…</span>}
          </p>
        </div>
      </header>

      <TodoForm isPending={createTodo.isPending} onAdd={(input) => createTodo.mutate(input)} />

      <TodoStats todos={data?.items} />
      <FilterBar />
      <TodoList
        todos={data?.items}
        isLoading={isLoading}
        isError={isError}
        error={error as Error | null}
        onRetry={() => void refetch()}
      />

      <footer className="mt-auto pt-6 text-center text-[11px] text-slate-600">
        Double-click a todo to edit · data persists in MongoDB Atlas
      </footer>
    </main>
  );
}
