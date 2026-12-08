import type { Request, Response } from 'express';
import { broadcastNotification, sendToDevice as sendToDeviceService } from './notification.service';
import { validateBroadcastNotification, validateDeviceNotification } from './notification.validation';

export async function broadcast(req: Request, res: Response): Promise<void> {
  const result = validateBroadcastNotification(req.body);

  if (!result.valid) {
    res.status(400).json({ success: false, message: result.message });
    return;
  }

  try {
    const messageId = await broadcastNotification(result.value);
    res.status(200).json({
      success: true,
      message: 'Notification broadcast initiated successfully.',
      messageId,
    });

  } catch (error) {
    // Log details server-side only; never leak Firebase internals to the client.
    const code = (error as { code?: string }).code;
    console.error('[notifications] FCM broadcast failed', code ?? '', error);
    res.status(500).json({ success: false, message: 'Failed to send notification.' });
  }
}

// FCM error codes that mean the supplied FID is bad, not that the server failed.
const INVALID_FID_CODES = new Set(['messaging/invalid-registration-token', 'messaging/invalid-argument']);
const UNREGISTERED_FID_CODE = 'messaging/registration-token-not-registered';

export async function sendToDevice(req: Request, res: Response): Promise<void> {
  const result = validateDeviceNotification(req.body);

  if (!result.valid) {
    res.status(400).json({ success: false, message: result.message });
    return;
  }

  const { fid, ...notification } = result.value;

  try {
    const messageId = await sendToDeviceService(fid, notification);
    res.status(200).json({
      success: true,
      message: 'Notification sent successfully.',
      messageId,
    });

  } catch (error) {
    const code = (error as { code?: string }).code;
    console.error('[notifications] FCM device send failed', code ?? '', error);

    if (code === UNREGISTERED_FID_CODE) {
      res.status(404).json({ success: false, message: 'Device is no longer registered.' });
      return;
    }
    if (code && INVALID_FID_CODES.has(code)) {
      res.status(400).json({ success: false, message: 'Invalid fid.' });
      return;
    }
    res.status(500).json({ success: false, message: 'Failed to send notification.' });
  }
}
