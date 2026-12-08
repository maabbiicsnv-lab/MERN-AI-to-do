import axios from 'axios';
import type { Paginated, Todo } from '../types/todo';

export const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10_000,
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const message =
      error?.response?.data?.error?.message ?? error.message ?? 'Request failed';
    return Promise.reject(new Error(message));
  }
);

export interface ListParams {
  completed?: 'true' | 'false';
  priority?: 'low' | 'medium' | 'high';
  search?: string;
  sort?: string;
}

export const todosApi = {
  async list(params: ListParams = {}) {
    const { data } = await api.get<{ success: true; data: Todo[]; pagination: Paginated<Todo>['pagination'] }>(
      '/todos',
      { params }
    );
    return { items: data.data, pagination: data.pagination };
  },
  async create(input: Pick<Todo, 'title'> & Partial<Todo>) {
    const { data } = await api.post<{ success: true; data: Todo }>('/todos', input);
    return data.data;
  },
  async update(id: string, patch: Partial<Pick<Todo, 'title' | 'completed' | 'priority' | 'dueDate'>>) {
    const { data } = await api.patch<{ success: true; data: Todo }>(`/todos/${id}`, patch);
    return data.data;
  },
  async toggle(id: string) {
    const { data } = await api.patch<{ success: true; data: Todo }>(`/todos/${id}/toggle`);
    return data.data;
  },
  async remove(id: string) {
    await api.delete(`/todos/${id}`);
  },
};
