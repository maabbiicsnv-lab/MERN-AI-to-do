import { Request, Response, NextFunction } from 'express';
import { todoService } from '../services/todo.service.js';
import { ListTodosQuery } from '../validators/todo.schema.js';

export const todoController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await todoService.list(req.query as unknown as ListTodosQuery);
      res.json({ success: true, data: result.items, pagination: result.pagination });
    } catch (err) { next(err); }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const todo = await todoService.create(req.body);
      res.status(201).json({ success: true, data: todo });
    } catch (err) { next(err); }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const todo = await todoService.getById(req.params.id as string);
      res.json({ success: true, data: todo });
    } catch (err) { next(err); }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const todo = await todoService.update(req.params.id as string, req.body);
      res.json({ success: true, data: todo });
    } catch (err) { next(err); }
  },

  async toggle(req: Request, res: Response, next: NextFunction) {
    try {
      const todo = await todoService.toggle(req.params.id as string);
      res.json({ success: true, data: todo });
    } catch (err) { next(err); }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await todoService.remove(req.params.id as string);
      res.status(204).send();
    } catch (err) { next(err); }
  },
};
