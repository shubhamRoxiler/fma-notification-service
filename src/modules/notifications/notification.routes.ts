import { Router } from 'express';
import { broadcast, sendToDevice } from './notification.controller';

const router = Router();

router.post('/broadcast', broadcast);
router.post('/send', sendToDevice);

export default router;
