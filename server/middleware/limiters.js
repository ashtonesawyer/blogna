import { rateLimit } from 'express-rate-limit';

const skipLimit = () => process.env.SKIP_RATE_LIMIT === 'true';

// all endpoints -- 1000 reqs per 15 mins
export const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min in ms
  limit: 1000,
  skip: skipLimit,
  message: {
    error: 'Too many requests. Please try again later',
  },
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

// login -- 5 reqs per 5 mins
export const loginLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 min in ms
  limit: 5,
  skip: skipLimit,
  message: {
    error: 'Too many login attempts. Please try again later',
  },
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});
