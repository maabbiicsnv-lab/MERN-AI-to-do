import { Search, ListFilter } from 'lucide-react';
import { useFilterStore } from '../store/useFilterStore';
import clsx from 'clsx';
import type { Priority } from '../types/todo';

const statusOptions = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Done' },
] as const;

const priorityOptions: Array<'all' | Priority> = ['all', 'high', 'medium', 'low'];

export function FilterBar() {
  const { status, priority, search, setStatus, setPriority, setSearch } = useFilterStore();

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 focus-within:border-indigo-400/50">
        <Search size={16} className="shrink-0 text-slate-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search todos…"
          aria-label="Search todos"
          className="h-11 w-full bg-transparent text-sm outline-none placeholder-slate-500"
        />
      </div>

      <div className="flex items-center gap-2">
        <ListFilter size={16} className="text-slate-500" aria-hidden />
        <div className="flex rounded-xl border border-white/10 bg-white/5 p-1 text-xs font-medium">
          {statusOptions.map((o) => (
            <button
              key={o.value}
              onClick={() => setStatus(o.value)}
              aria-pressed={status === o.value}
              className={clsx(
                'rounded-lg px-3 py-2 transition-colors',
                status === o.value ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-slate-100'
              )}
            >
              {o.label}
            </button>
          ))}
        </div>

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as 'all' | Priority)}
          aria-label="Filter by priority"
          className="h-10 rounded-xl border border-white/10 bg-slate-900/60 px-3 text-xs font-medium capitalize text-slate-300 outline-none"
        >
          {priorityOptions.map((p) => (
            <option key={p} value={p}>
              {p === 'all' ? 'All priorities' : `${p} priority`}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
