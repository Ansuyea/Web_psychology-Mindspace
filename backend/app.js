import express from 'express';
import cors from 'cors';
import healthRouter from './routes/health.js';
import authRouter from './routes/auth.js';
import adminRouter from './routes/admin.js';
import assessmentRouter from './routes/assessment.js';
import psychologistsRouter from './routes/psychologists.js';
import reservationsRouter from './routes/reservations.js';
import articlesRouter from './routes/articles.js';
import moodRouter from './routes/mood.js';

const app = express();

const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://localhost:8080',
  'http://127.0.0.1:8080',
  'http://localhost:5500',
  'https://web-psychology-mindspace.24552011020.workers.dev/',
].filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    // Izinkan request tanpa origin (file://, curl) dan origin di daftar
    if (!origin || allowedOrigins.includes(origin)) {
      return cb(null, true);
    }
    return cb(null, false);
  },
}));
app.use(express.json());

app.use('/api', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);
app.use('/api/assessment', assessmentRouter);
app.use('/api/psychologists', psychologistsRouter);
app.use('/api/reservations', reservationsRouter);
app.use('/api/articles', articlesRouter);
app.use('/api/mood', moodRouter);

export default app;
