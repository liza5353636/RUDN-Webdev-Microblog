import { Router } from 'express';
import * as posts from '../controllers/posts.controller.ts';
import { validateId } from '../middleware/validation.ts';
import { validatePostCreate, validatePostUpdate } from '../middleware/posts.middleware.ts';

export const postsRouter = Router();
postsRouter.get('/posts', posts.list);
postsRouter.get('/posts/:id', validateId, posts.get);
postsRouter.post('/posts', validatePostCreate, posts.create);
postsRouter.patch('/posts/:id', validateId, validatePostUpdate, posts.update);
postsRouter.delete('/posts/:id', validateId, posts.remove);
