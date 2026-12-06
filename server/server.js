import express from 'express';
import cookieParser from 'cookie-parser';
import router from './api/api.js';

const app = express();
const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '127.0.0.1';

app.use(express.json());
app.use(cookieParser());

app.use('/api', router);

app.use((_req, res) => {
  res.status(404).json({ error: 'Resource not found' });
});

app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
});
