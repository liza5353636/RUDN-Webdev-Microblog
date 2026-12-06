export type Author = {
  id: number;
  displayName: string;
};

export type User = Author & {
  email: string;
  createdAt: string;
};

export type Post = {
  id: number;
  title: string;
  body: string;
  author: Author;
  commentsCount: number;
  createdAt: string;
};

export type Comment = {
  id: number;
  postId: number;
  body: string;
  author: Author;
  createdAt: string;
};

export type UserInput = {
  email: string;
  displayName: string;
};

export type PostInput = {
  title: string;
  body: string;
  authorId: number;
};

export type PostUpdate = {
  title?: string;
  body?: string;
};

export type CommentInput = {
  body: string;
  authorId: number;
};

export type FeedFilters = {
  authorId?: number;
  q?: string;
  sort: 'new' | 'old' | 'title';
  limit: number;
  offset: number;
};
