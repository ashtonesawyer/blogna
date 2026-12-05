import { describe, expect, it } from '@jest/globals';
import express from 'express';
import { matchedData } from 'express-validator';
import request from 'supertest';
import { createPostRules } from '../middleware/postsRules.js';
import { createRules as createCommentRules } from '../middleware/commentsRules.js';
import validate from '../middleware/validator.js';

const app = express();

app.use(express.json());

//Utilize validation middleware used by the real endpoints
app.post('/posts', createPostRules, validate, (req, res) => {
  return res.json(matchedData(req, { locations: ['body'] }));
});

app.post('/comments', createCommentRules, validate, (req, res) => {
  return res.json(matchedData(req, { locations: ['body'] }));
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
