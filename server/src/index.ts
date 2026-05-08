import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import generateRouter from './routes/generate.js';
import explainRouter from './routes/explain.js';
import quizRouter from './routes/quiz.js';
import pdfQuizRouter from './routes/pdfQuiz.js';

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(cors({
  origin: ['http://localhost:5174', 'http://127.0.0.1:5174'],
  methods: ['GET', 'POST'],
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));

app.use('/api', generateRouter);
app.use('/api', explainRouter);
app.use('/api', quizRouter);
app.use('/api', pdfQuizRouter);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`DeepSeek API: ${process.env.DEEPSEEK_API_KEY ? 'configured ✓' : 'NOT SET - copy .env.example to .env!'}`);
});
