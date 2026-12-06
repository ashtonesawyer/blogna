/*
Comment creation/editing share the same content rules.
*/

import { body, param } from 'express-validator';

//Match VARCHAR(255)
export const createRules = [
  body('content')
    .isString()
    .withMessage('Content must be a string')
    .bail()
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('Write a comment between 1 and 255 characters.'),
];

export const patchRules = [
  param('id')
    .trim()
    .notEmpty()
    .withMessage('ID is required')
    .bail()
    .isInt({ min: 1 })
    .withMessage('ID must be a positive integer')
    .bail(),

  ...createRules,
];

export const deleteRules = [
  param('id')
    .trim()
    .notEmpty()
    .withMessage('ID is required')
    .bail()
    .isInt({ min: 1 })
    .withMessage('ID must be a positive integer')
    .bail(),
];
