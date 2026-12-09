import { rateLimit } from 'express-rate-limit';

// all endpoints -- 100 reqs per 15 mins
export const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min in ms
  limit: 100,
  message: {
    error: 'Too many requests. Please try again later',
  },
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

// login -- 5 reqs per min
export const loginLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 min in ms
  limit: 5,
  message: {
    error: 'Too many login attempts. Please try again later',
  },
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});
