import { describe, expect, it, beforeEach } from '@jest/globals';
import express from 'express';
import { matchedData } from 'express-validator';
import request from 'supertest';
import { createPostRules, patchRules } from '../middleware/postsRules.js';
import { createRules as createCommentRules } from '../middleware/commentsRules.js';
import validate from '../middleware/validator.js';

const app = express();

app.use(express.json());

//Utilize validation middleware used by the real endpoints
app.post('/posts', createPostRules, validate, (req, res) => {
  return res.json(matchedData(req, { locations: ['body'] }));
});

app.patch('/posts/:id', patchRules, validate, (req, res) => {
  const { title, content } = matchedData(req, { locations: ['body'] });

  return res.json({ title, content });
});

app.post('/comments', createCommentRules, validate, (req, res) => {
  return res.json(matchedData(req, { locations: ['body'] }));
});

beforeEach(() => {
  process.env.SKIP_RATE_LIMIT = 'true';
});

describe('Post and comment validation', () => {
  it.each([
    { content: 'Body' },
    { title: 123, content: 'Body' },
    { title: ['Title'], content: 'Body' },
    { title: '   ', content: 'Body' },
    { title: 'a'.repeat(256), content: 'Body' },
    { title: 'Title', content: {} },
    { title: 'Title', content: '   ' },
  ])('rejects invalid post input: %j', async (body) => {
    const response = await request(app).post('/posts').send(body).expect(400);

    expect(response.body.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: expect.any(String) })]),
    );
  });

  it('trims valid post fields and excludes an unvalidated author ID', async () => {
    const response = await request(app)
      .post('/posts')
      .send({ title: '  Title  ', content: '  Body  ', authorId: 99 })
      .expect(200);

    expect(response.body).toEqual({ title: 'Title', content: 'Body' });
  });

  it.each([undefined, 123, [], {}, '   ', 'a'.repeat(256)])(
    'rejects invalid comment content: %j',
    async (content) => {
      await request(app).post('/comments').send({ content }).expect(400);
    },
  );

  it('accepts the 255-character comment boundary after trimming', async () => {
    const content = 'a'.repeat(255);

    const response = await request(app)
      .post('/comments')
      .send({ content: `  ${content}  ` })
      .expect(200);

    expect(response.body).toEqual({ content });
  });
});

describe('Post update validation', () => {
  it.each([
    {},
    { title: 123 },
    { title: '   ' },
    { title: 'a'.repeat(256) },
    { content: 123 },
    { content: '   ' },
    { title: null },
    { content: null },
    // eslint-disable-next-line camelcase
    { author_id: 2 },
  ])('rejects invalid post update: %j', async (body) => {
    await request(app).patch('/posts/1').send(body).expect(400);
  });

  it('accepts a title-only update', async () => {
    const response = await request(app)
      .patch('/posts/1')
      .send({ title: '  New title  ' })
      .expect(200);

    expect(response.body).toEqual({ title: 'New title' });
  });

  it('accepts a content-only update', async () => {
    const response = await request(app)
      .patch('/posts/1')
      .send({ content: '  New content  ' })
      .expect(200);

    expect(response.body).toEqual({ content: 'New content' });
  });

  it('accepts updating both fields', async () => {
    const response = await request(app)
      .patch('/posts/1')
      .send({ title: 'New title', content: 'New content' })
      .expect(200);

    expect(response.body).toEqual({
      title: 'New title',
      content: 'New content',
    });
  });

  it('excludes an unvalidated author ID from an update', async () => {
    const response = await request(app)
      .patch('/posts/1')
      // eslint-disable-next-line camelcase
      .send({ title: 'New title', author_id: 2 })
      .expect(200);

    expect(response.body).toEqual({ title: 'New title' });
  });
});
