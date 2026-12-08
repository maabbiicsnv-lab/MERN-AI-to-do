import { Router } from 'express';
import { todoController } from '../controllers/todo.controller.js';
import { validate } from '../middleware/validate.js';
import {
  createTodoSchema,
  idParamSchema,
  listTodosSchema,
  updateTodoSchema,
} from '../validators/todo.schema.js';

export const todoRouter = Router();

todoRouter.get('/', validate(listTodosSchema), todoController.list);
todoRouter.post('/', validate(createTodoSchema), todoController.create);
todoRouter.get('/:id', validate(idParamSchema), todoController.getById);
todoRouter.patch('/:id/toggle', validate(idParamSchema), todoController.toggle);
todoRouter.patch('/:id', validate(updateTodoSchema), todoController.update);
todoRouter.delete('/:id', validate(idParamSchema), todoController.remove);
