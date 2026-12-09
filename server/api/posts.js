import { Router } from 'express';
//import { matchedData, param } from 'express-validator';
import { matchedData, param, query } from 'express-validator';
import db from '../db.js';
import authJWT from '../middleware/authJWT.js';
import validate from '../middleware/validator.js';
import { createPostRules, patchRules } from '../middleware/postsRules.js';
import { createRules as createCommentRules } from '../middleware/commentsRules.js';

const router = new Router();

/*
Build the shared query for comment records and their public author details.
SQL aliases provide camelCase property names for the React components.

Return comment records with the public authors details.
*/

const commentQuery = function commentQuery() {
  return db('comments')
    .join('users', 'comments.author_id', 'users.id')
    .select(
      'comments.id',
      'comments.content',
      'comments.created_at as createdAt',
      'users.fullname as authorName',
      'users.id as authorId',
    );
};

/*
Validate :id parameters before running their route handlers.
The existing database uses positive PostgreSQL integer IDs.

Validate IDs using the project's shared validation response format.
*/
router.param('id', async (req, res, next) => {
  try {
    await param('id')
      .matches(/^[1-9]\d*$/)
      .withMessage('Invalid post ID.')
      .bail()
      .isInt({ min: 1, max: 2_147_483_647 })
      .withMessage('Invalid post ID.')
      .run(req);

    return validate(req, res, next);
  } catch (error) {
    return next(error);
  }
});

//Searching and reading posts are public, including for signed-out visitors
router.get(
  '/',
  query('q')
    .optional()
    .isString()
    .withMessage('Search must be text.')
    .bail()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Search must be 200 characters or fewer.'),
  validate,
  async (req, res, next) => {
    const { q = '' } = matchedData(req, { locations: ['query'] });

    try {
      const postsQuery = db('posts')
        .join('users', 'posts.author_id', 'users.id')
        .select(
          'posts.id',
          'posts.title',
          'posts.created_at as createdAt',
          'users.fullname as authorName',
          db.raw('left(??, ?) as ??', ['posts.content', 160, 'excerpt']),
        )
        .orderBy('posts.created_at', 'desc')
        .orderBy('posts.id', 'desc');

      if (q) {
        //SQL wildcard characters as literal search text
        const pattern = `%${q.replace(/[\\%_]/g, '\\$&')}%`;

        postsQuery.where((builder) => {
          builder
            .whereILike('posts.title', pattern)
            .orWhereILike('posts.content', pattern)
            .orWhereILike('users.fullname', pattern);
        });
      }

      const posts = await postsQuery;

      return res.json({ posts });
    } catch (error) {
      return next(error);
    }
  },
);

//Return a single complete post with the public author details.
//Reading a post is available to vistiros without a signed-in session.
router.get('/:id', async (req, res, next) => {
  try {
    const post = await db('posts')
      .join('users', 'posts.author_id', 'users.id')
      .select(
        'posts.id',
        'posts.title',
        'posts.content',
        'posts.created_at as createdAt',
        'users.fullname as authorName',
        'users.id as authorId',
      )
      .where('posts.id', Number(req.params.id))
      .first();

    if (!post) {
      return res.status(404).json({ msg: 'Post Not Found.' });
    }

    return res.json({ post });
  } catch (error) {
    return next(error);
  }
});

// Save a post using the author from the verified session cookie.
// Authenticate, validate, and then save the post.
router.post('/', authJWT, createPostRules, validate, async (req, res, next) => {
  const { title, content } = matchedData(req, { locations: ['body'] });

  try {
    const [post] = await db('posts')
      .insert({
        title,
        content,
        // eslint-disable-next-line camelcase
        author_id: req.account.id,
      })
      .returning('id');

    return res.status(201).json({ post });
  } catch (error) {
    return next(error);
  }
});

// delete an existing post if the authenticated user owns it
router.delete('/:id', authJWT, async (req, res, next) => {
  const uid = req.account.id;
  const id = Number(req.params.id);

  try {
    // check if post exists
    const post = await db('posts').where({ id }).first();

    if (!post) {
      return res.status(404).json({ msg: 'Post not found.' });
    }

    // verify user owns the post
    if (uid !== post.author_id) {
      return res.status(403).json({ msg: 'You do not have access to this resource' });
    }

    // delete post
    const [deleted] = await db('posts')
      // eslint-disable-next-line camelcase
      .where({ id, author_id: uid })
      .del()
      .returning('id');

    if (!deleted) {
      return res.status(404).json({ msg: 'Unable to delete post.' });
    }

    return res.status(200).json({ id: deleted.id });
  } catch (error) {
    return next(error);
  }
});

// edit an existing post if the authenticated user owns it
router.patch('/:id', authJWT, patchRules, validate, async (req, res, next) => {
  const uid = req.account.id;
  const id = Number(req.params.id);
  const { title, content } = matchedData(req, { locations: ['body'] });

  try {
    // check if post exists
    const post = await db('posts').where({ id }).first();

    if (!post) {
      return res.status(404).json({ msg: 'Unable to edit post.' });
    }

    // verify user owns post
    if (uid !== post.author_id) {
      return res.status(403).json({ msg: 'You do not have access to this resource' });
    }

    // store fields to be updated
    const updates = {};

    if (title !== undefined) {
      updates.title = title;
    }

    if (content !== undefined) {
      updates.content = content;
    }

    // update post and timestamp
    const [updated] = await db('posts')
      // eslint-disable-next-line camelcase
      .where({ id, author_id: uid })
      // eslint-disable-next-line camelcase
      .update({ ...updates, updated_at: db.fn.now(0) })
      .returning(['id', 'title', 'content']);

    if (!updated) {
      return res.status(404).json({ msg: 'Post not found.' });
    }

    return res.status(200).json({ post: updated });
  } catch (error) {
    return next(error);
  }
});
// ---- Comments ----

// Return comments in chronological order
router.get('/:id/comments', async (req, res, next) => {
  try {
    const post = await db('posts').where('id', Number(req.params.id)).first('id');

    if (!post) {
      return res.status(404).json({ msg: 'Post not found.' });
    }

    const comments = await commentQuery()
      .where('comments.post_id', post.id)
      .orderBy('comments.created_at', 'asc')
      .orderBy('comments.id', 'asc');

    return res.json({ comments });
  } catch (error) {
    return next(error);
  }
});

/*
 * Require the existing JWT session before accepting a comment.
 * The authenticated user determines the author of the saved record.
 */
router.post('/:id/comments', authJWT, createCommentRules, validate, async (req, res, next) => {
  const { content } = matchedData(req, { locations: ['body'] });

  try {
    const post = await db('posts').where('id', Number(req.params.id)).first('id');

    if (!post) {
      return res.status(404).json({ msg: 'Post not found.' });
    }

    const [created] = await db('comments')
      .insert({
        content,
        // eslint-disable-next-line camelcase
        author_id: req.account.id,
        // eslint-disable-next-line camelcase
        post_id: post.id,
      })
      .returning('id');

    // Include author details so the client can display the saved comment.
    const comment = await commentQuery().where('comments.id', created.id).first();

    return res.status(201).json({ comment });
  } catch (error) {
    return next(error);
  }
});

// Return a generic JSON error while logging details on the server.
router.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  console.error(error);

  return res.status(500).json({
    msg: 'Unable to process the post request. Please try again.',
  });
});

export default router;
