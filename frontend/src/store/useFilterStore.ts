import { create } from 'zustand';
import type { TodoFilters } from '../types/todo';

interface FilterState extends TodoFilters {
  setStatus: (status: TodoFilters['status']) => void;
  setPriority: (priority: TodoFilters['priority']) => void;
  setSearch: (search: string) => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  status: 'all',
  priority: 'all',
  search: '',
  setStatus: (status) => set({ status }),
  setPriority: (priority) => set({ priority }),
  setSearch: (search) => set({ search }),
}));
