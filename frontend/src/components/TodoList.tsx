import { CheckCheck, Loader2, AlertTriangle, Inbox } from 'lucide-react';
import type { Todo } from '../types/todo';
import { TodoItem } from './TodoItem';

interface Props {
  todos: Todo[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  onRetry: () => void;
}

export function TodoList({ todos, isLoading, isError, error, onRetry }: Props) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-slate-500">
        <Loader2 className="animate-spin-slow" size={28} />
        <p className="text-sm">Loading your todos…</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/5 py-14 text-center">
        <AlertTriangle className="text-rose-400" size={28} />
        <div>
          <p className="font-medium text-rose-300">Couldn’t reach the API</p>
          <p className="mt-1 max-w-sm text-xs text-rose-200/60">{error?.message}</p>
        </div>
        <button
          onClick={onRetry}
          className="rounded-xl border border-rose-400/30 px-4 py-2 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-500/10"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!todos || todos.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center text-slate-500">
        <Inbox size={32} strokeWidth={1.5} />
        <p className="text-sm">Nothing here yet — add your first todo above.</p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-2" aria-label="Todo list">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </ul>
  );
}

export function TodoStats({ todos }: { todos: Todo[] | undefined }) {
  const total = todos?.length ?? 0;
  const done = todos?.filter((t) => t.completed).length ?? 0;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-slate-400">
      <CheckCheck size={16} className="text-emerald-400" />
      <span>
        <strong className="text-slate-100">{done}</strong> of <strong className="text-slate-100">{total}</strong> complete
      </span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Completion">
        <div className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-emerald-400 transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
      <span className="w-9 text-right font-mono text-[11px] text-slate-500">{pct}%</span>
    </div>
  );
}
