import { Router } from 'express';
import * as comments from '../controllers/comments.controller.ts';
import { validateId } from '../middleware/validation.ts';
import { validateCommentCreate, validateCommentUpdate } from '../middleware/comments.middleware.ts';

export const commentsRouter = Router();
commentsRouter.get('/posts/:postId/comments', validateId, comments.list);
commentsRouter.post('/posts/:postId/comments', validateId, validateCommentCreate, comments.create);
commentsRouter.patch('/comments/:id', validateId, validateCommentUpdate, comments.update);
commentsRouter.delete('/comments/:id', validateId, comments.remove);
