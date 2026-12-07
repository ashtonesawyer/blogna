/*
Check field types before trimming and validating their contents.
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

// validation rules for editing a post
export const patchRules = [
  body('title')
    .optional()
    .isString()
    .withMessage('Post title must be a string.')
    .bail()
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('Enter a title between 1 and 255 characters.'),

  body('content')
    .optional()
    .isString()
    .withMessage('Post content must be a string.')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Post content is required.'),

  // require at least one field to update
  body().custom((value) => {
    if (value?.title === undefined && value?.content === undefined) {
      throw new Error('Title or content is required');
    }

    return true;
  }),
];
