import { getMessaging, type Message } from "firebase-admin/messaging";
import { getFirebaseApp } from "../../config/firebase";
import type { BroadcastNotificationInput } from "./notification.validation";

// Fixed on the backend; clients cannot choose the topic.
export const BROADCAST_TOPIC = "fma_all_users";

type Target = { topic: string } | { fid: string };

function buildMessage(
  target: Target,
  { title, body, data }: BroadcastNotificationInput,
): Message {
  return {
    ...target,
    notification: { title, body },
    data,
  };
}

/** Sends a notification to every installation subscribed to the broadcast topic. Returns the FCM message ID. */
export async function broadcastNotification(
  input: BroadcastNotificationInput,
): Promise<string> {
  return getMessaging(getFirebaseApp()).send(
    buildMessage({ topic: BROADCAST_TOPIC }, input),
  );
}

/** Sends a notification to a single app instance, identified by its Firebase Installation ID. Returns the FCM message ID. */
export async function sendToDevice(
  fid: string,
  input: BroadcastNotificationInput,
): Promise<string> {
  return getMessaging(getFirebaseApp()).send(buildMessage({ fid }, input));
}
