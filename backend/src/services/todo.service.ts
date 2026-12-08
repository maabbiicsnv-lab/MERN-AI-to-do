import { FilterQuery } from 'mongoose';
import { Todo, TodoDocument } from '../models/Todo.js';
import { ApiError } from '../utils/ApiError.js';
import { CreateTodoInput, ListTodosQuery, UpdateTodoInput } from '../validators/todo.schema.js';

const PRIORITY_RANK: Record<string, number> = { low: 1, medium: 2, high: 3 };

type Priority = 'low' | 'medium' | 'high';
interface LeanTodo {
  _id: unknown;
  title: string;
  completed: boolean;
  priority: Priority;
  dueDate: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export const todoService = {
  async list(query: ListTodosQuery) {
    const { completed, priority, search, sort, page, limit } = query;
    const filter: FilterQuery<TodoDocument> = {};

    if (completed !== undefined) filter.completed = completed === 'true';
    if (priority) filter.priority = priority;
    if (search) filter.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };

    const sortSpec: Record<string, 1 | -1> = {};
    if (sort) {
      const dir = sort.startsWith('-') ? -1 : 1;
      const field = sort.replace(/^-/, '');
      sortSpec[field] = dir;
    } else {
      sortSpec.createdAt = -1;
    }

    const skip = (page - 1) * limit;
    const [rawItems, total] = await Promise.all([
      Todo.find(filter).sort(sortSpec).skip(skip).limit(limit).lean(),
      Todo.countDocuments(filter),
    ]);
    const items = rawItems as unknown as LeanTodo[];

    // Rank by priority in memory when sorting by priority (string enum sorts alphabetically)
    if (sort?.replace(/^-/, '') === 'priority') {
      const dir = sort.startsWith('-') ? -1 : 1;
      items.sort((a, b) => dir * (PRIORITY_RANK[a.priority]! - PRIORITY_RANK[b.priority]!));
    }

    return {
      items: items.map((t) => ({ ...t, id: String(t._id), _id: undefined })),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    };
  },

  async create(input: CreateTodoInput) {
    const todo = await Todo.create(input);
    return todo.toJSON();
  },

  async getById(id: string) {
    const todo = await Todo.findById(id);
    if (!todo) throw ApiError.notFound('Todo not found');
    return todo.toJSON();
  },

  async update(id: string, input: UpdateTodoInput) {
    const todo = await Todo.findByIdAndUpdate(id, input, {
      new: true,
      runValidators: true,
    });
    if (!todo) throw ApiError.notFound('Todo not found');
    return todo.toJSON();
  },

  async toggle(id: string) {
    const todo = await Todo.findById(id);
    if (!todo) throw ApiError.notFound('Todo not found');
    todo.completed = !todo.completed;
    await todo.save();
    return todo.toJSON();
  },

  async remove(id: string) {
    const todo = await Todo.findByIdAndDelete(id);
    if (!todo) throw ApiError.notFound('Todo not found');
    return todo.toJSON();
  },
};
