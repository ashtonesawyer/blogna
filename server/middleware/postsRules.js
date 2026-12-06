/*
Check field types before trimming and validating their contents.
*/
import { body, param } from 'express-validator';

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

// validation rules for deleting post
export const deleteRules = [
  param('id')
    .trim()
    .notEmpty()
    .withMessage('ID is required')
    .bail()
    .isInt({ min: 1, max: 2147483647 })
    .withMessage('ID must be a valid positive integer')
    .bail(),
];

// validation rules for editing a post
export const patchRules = [
  param('id')
    .trim()
    .notEmpty()
    .withMessage('ID is required')
    .bail()
    .isInt({ min: 1, max: 2147483647 })
    .withMessage('ID must be a valid positive integer')
    .bail(),

  body('title')
    .optional()
    .isString()
    .withMessage('Title must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .bail()
    .isLength({ max: 255 })
    .withMessage('Title must not exceed 255 characters'),

  body('content')
    .optional()
    .isString()
    .withMessage('Content must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Content is required')
    .bail(),

  // require at least one field to update
  body().custom((value) => {
    if (value?.title === undefined && value?.content === undefined) {
      throw new Error('Title or content is required');
    }

    return true;
  }),
];
