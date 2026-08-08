import express from 'express';
import { apiRouter } from './routes.ts';

export function createExpressApp() {
  const app = express();

  // Increase payload limit for image upload base64 posture analysis
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  // API router
  app.use('/api', apiRouter);

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  return app;
}
