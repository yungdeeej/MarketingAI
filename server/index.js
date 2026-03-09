import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { generateRouter } from './routes/generate.js';
import { contentRouter } from './routes/content.js';
import { companiesRouter } from './routes/companies.js';
import { campaignsRouter } from './routes/campaigns.js';
import { analyticsRouter } from './routes/analytics.js';
import { assetsRouter } from './routes/assets.js';
import { publishRouter } from './routes/publish.js';
import { authRouter } from './routes/auth.js';

dotenv.config({ path: '../.env' });

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));

app.use('/api/generate', generateRouter);
app.use('/api/content', contentRouter);
app.use('/api/companies', companiesRouter);
app.use('/api/campaigns', campaignsRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/assets', assetsRouter);
app.use('/api/publish', publishRouter);
app.use('/api/auth', authRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error', code: 'INTERNAL_ERROR' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
