import express, { type NextFunction, type Request, type Response } from 'express';
import notificationRoutes from './modules/notifications/notification.routes';

const app = express();

app.use(express.json());

app.get("/", (_req, res) => {
  res.status(200).json({ success: true, message: 'server running.' });
});

app.use('/notifications', notificationRoutes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: 'Not found.' });
});

// Malformed JSON bodies surface here from express.json().
app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, _next: NextFunction) => {
  if (err.type === 'entity.parse.failed') {
    res.status(400).json({ success: false, message: 'Invalid JSON body.' });
    return;
  }
  console.error('[app] Unhandled error', err);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

export default app;
