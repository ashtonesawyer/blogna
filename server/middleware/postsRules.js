/*
Check feild types before trimming and validating their contents.
*/
import { body } from 'express-validator';

export const createPostRules = [
  body('title')
    .isString()
    .withMessage('Post title must be a string.')
    .bail()
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('Enter a title between 1 and 255 characters.'),

  body('content')
    .isString()
    .withMessage('Post content must be a string.')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Post content is required.'),
];
