import express from 'express';
import cookieParser from 'cookie-parser';
import router from './api/api.js';
import { limiter } from './middleware/limiters.js';

const parseProxy = function parseProxy(str) {
  switch (str) {
    case 'true':
      return true;
    case 'false':
      return false;
    default:
      return str;
  }
};

const app = express();

const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '127.0.0.1';
const TRUST_PROXY = parseProxy(process.env.TRUST_PROXY) || false; // false, loopback, {CIDR subnet}, etc.

app.set('trust proxy', TRUST_PROXY);

app.use(express.json());
app.use(cookieParser());
app.use(limiter);

app.use('/api', router);

app.use((_req, res) => {
  res.status(404).json({ error: 'Resource not found' });
});

app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
});
