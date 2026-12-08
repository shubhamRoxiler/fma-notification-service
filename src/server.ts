import 'dotenv/config';
import app from './app';
import { getFirebaseApp } from './config/firebase';

const PORT = Number(process.env.PORT) || 3000;

// Initialize Firebase Admin at startup so misconfiguration fails fast.
try {
  getFirebaseApp();
  console.log(`[firebase] Admin SDK initialized for project ${process.env.FIREBASE_PROJECT_ID}`);
} catch (error) {
  console.error('[firebase] Failed to initialize Admin SDK:', (error as Error).message);
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`[server] Listening on http://localhost:${PORT}`);
});
