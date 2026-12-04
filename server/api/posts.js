import { Router } from 'express';
import { matchedData, param } from 'express-validator';
import db from '../db.js';
import authJWT from '../middleware/authJWT.js';
import validate from '../middleware/validator.js';
import { createPostRules } from '../middleware/postsRules.js';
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

// Return homepage summaries, with the newest posts first.
router.get('/', async (req, res, next) => {
  try {
    const posts = await db('posts')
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

    return res.json({ posts });
  } catch (error) {
    return next(error);
  }
});

// Return the complete article for the single-post view.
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
      )
      .where('posts.id', Number(req.params.id))
      .first();

    if (!post) {
      return res.status(404).json({ msg: 'Post not found.' });
    }

    return res.json({ post });
  } catch (error) {
    return next(error);
  }
});

//Save a post using the author from the verified session cookie.
//Authenticate, validate, and then save the post.
router.post('/', authJWT, createPostRules, validate, async (req, res, next) => {
  const { title, content } = matchedData(req, { locations: ['body'] });

  try {
    const [post] = await db('posts')
      .insert({
        title,
        content,
        //The authenticated account determines authorship.
        //eslint-disable-next-line camelcase
        author_id: req.account.id,
      })
      .returning('id');

    return res.status(201).json({ post });
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', (req, res) => {
  return res.json({ msg: 'todo: delete one post by id' });
});

router.patch('/:id', (req, res) => {
  return res.json({ msg: 'todo: edit one post by id' });
});

// ---- Comments ----

//Return comments in chronological order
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
