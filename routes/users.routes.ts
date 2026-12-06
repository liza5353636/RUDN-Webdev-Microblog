import { Router } from 'express';
import * as users from '../controllers/users.controller.ts';
import { validateId } from '../middleware/validation.ts';
import { validateUserCreate, validateUserUpdate } from '../middleware/users.middleware.ts';

export const usersRouter = Router();
usersRouter.get('/users', users.list);
usersRouter.get('/users/:id', validateId, users.get);
usersRouter.post('/users', validateUserCreate, users.create);
usersRouter.patch('/users/:id', validateId, validateUserUpdate, users.update);
usersRouter.delete('/users/:id', validateId, users.remove);
