import express from 'express';
import { usersRouter } from './routes/users.routes.ts';
import { postsRouter } from './routes/posts.routes.ts';
import { errors, notFound } from './middleware/errors.middleware.ts';

const app = express();

app.use(express.json());
app.use(usersRouter, postsRouter);
app.use(notFound, errors);

const port = process.env.PORT ?? '3001';

app.listen(Number(port), () => console.log(`Listening on ${port}`));
