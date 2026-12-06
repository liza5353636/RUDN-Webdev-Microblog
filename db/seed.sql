INSERT INTO users (email, display_name) VALUES
  ('anna@example.com', 'Anna'),
  ('boris@example.com', 'Boris'),
  ('clara@example.com', 'Clara');

INSERT INTO posts (title, body, author_id) VALUES
  ('First day with Express', 'A new beginning.', 1),
  ('PostgreSQL notes', 'Working with joins.', 2),
  ('Weekend reading', 'Books and coffee.', 1),
  ('Express routing', 'A guide to routes.', 3),
  ('Quiet update', 'No comments yet.', 2);

INSERT INTO comments (post_id, body, author_id) VALUES
  (1, 'Welcome!', 2),
  (1, 'Thanks for sharing.', 3),
  (2, 'Useful notes.', 1),
  (3, 'Sounds lovely.', 2),
  (4, 'Great guide.', 1);
