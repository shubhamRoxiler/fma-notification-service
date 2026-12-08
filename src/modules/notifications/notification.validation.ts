export interface BroadcastNotificationInput {
  title: string;
  body: string;
  data?: Record<string, string>;
}

export type ValidationResult =
  | { valid: true; value: BroadcastNotificationInput }
  | { valid: false; message: string };

// Keys FCM rejects in the data payload.
const RESERVED_DATA_KEYS = new Set(['from', 'notification', 'message_type']);
const RESERVED_DATA_KEY_PREFIXES = ['google.', 'gcm.'];

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isReservedKey(key: string): boolean {
  const lower = key.toLowerCase();
  return RESERVED_DATA_KEYS.has(lower) || RESERVED_DATA_KEY_PREFIXES.some((p) => lower.startsWith(p));
}

/**
 * FCM requires every data value to be a string. Numbers and booleans are
 * converted; anything else (objects, arrays, null) is rejected.
 */
function normalizeData(data: unknown): { ok: true; value?: Record<string, string> } | { ok: false; message: string } {
  if (data === undefined) {
    return { ok: true };
  }

  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    return { ok: false, message: 'Data must be an object of string values.' };
  }

  const normalized: Record<string, string> = {};
  for (const [key, value] of Object.entries(data)) {
    if (isReservedKey(key)) {
      return { ok: false, message: `Data key "${key}" is reserved by FCM.` };
    }
    if (typeof value === 'string') {
      normalized[key] = value;
    } else if (typeof value === 'number' || typeof value === 'boolean') {
      normalized[key] = String(value);
    } else {
      return { ok: false, message: `Data value for "${key}" must be a string.` };
    }
  }

  return { ok: true, value: normalized };
}

export function validateBroadcastNotification(payload: unknown): ValidationResult {
  const { title, body, data } = (payload ?? {}) as Record<string, unknown>;

  if (!isNonEmptyString(title) || !isNonEmptyString(body)) {
    return { valid: false, message: 'Title and body are required.' };
  }

  const normalizedData = normalizeData(data);
  if (!normalizedData.ok) {
    return { valid: false, message: normalizedData.message };
  }

  return {
    valid: true,
    value: { title: title.trim(), body: body.trim(), data: normalizedData.value },
  };
}

export interface DeviceNotificationInput extends BroadcastNotificationInput {
  fid: string;
}

export type DeviceValidationResult =
  | { valid: true; value: DeviceNotificationInput }
  | { valid: false; message: string };

export function validateDeviceNotification(payload: unknown): DeviceValidationResult {
  const { fid } = (payload ?? {}) as Record<string, unknown>;

  if (!isNonEmptyString(fid)) {
    return { valid: false, message: 'fid is required.' };
  }

  const result = validateBroadcastNotification(payload);
  if (!result.valid) {
    return result;
  }

  return { valid: true, value: { ...result.value, fid: fid.trim() } };
}
