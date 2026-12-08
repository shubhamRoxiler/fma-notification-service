# fma-notification-service

Minimal Express + TypeScript service that broadcasts FCM notifications to the `fma_all_users` topic via the Firebase Admin SDK.

The mobile app owns FID registration and topic subscription. This service only sends to the topic: no device tokens, no storage, no subscribe endpoints.

## Setup

```bash
npm install
cp .env.example .env   # fill in values from your Firebase service-account JSON
npm run dev            # or: npm run build && npm start
```

Get the credentials from Firebase Console → Project settings → Service accounts → _Generate new private key_. Copy `project_id`, `client_email` and `private_key` into `.env`. Keep `FIREBASE_PRIVATE_KEY` quoted, with its `\n` escapes intact. Never commit `.env` or the JSON file.

On startup the server logs `[firebase] Admin SDK initialized for project <id>`. If a variable is missing, it exits immediately.

## API

### `POST /notifications/broadcast`

```json
{
  "title": "New Announcement",
  "body": "A new announcement is available.",
  "data": { "type": "ANNOUNCEMENT", "announcementId": "123" }
}
```

- `title` and `body` must be non-empty strings.
- `data` is optional. It must be a flat object. Numbers and booleans are converted to strings. Nested objects, arrays, `null` and FCM-reserved keys (`from`, `notification`, `message_type`, `google.*`, `gcm.*`) are rejected.
- The topic is fixed on the server. Clients can't set it.

| Status | Body                                                                                                                         |
| ------ | ---------------------------------------------------------------------------------------------------------------------------- |
| 200    | `{ "success": true, "message": "Notification broadcast initiated successfully.", "messageId": "projects/.../messages/..." }` |
| 400    | `{ "success": false, "message": "Title and body are required." }` (or a data / JSON validation message)                      |
| 500    | `{ "success": false, "message": "Failed to send notification." }` (the Firebase error is logged on the server)               |

### `POST /notifications/send`

Sends to a single device. Useful for checking delivery to one phone (e.g. an iPhone) without the topic.

```json
{
  "fid": "<Firebase Installation ID of the app instance>",
  "title": "Test",
  "body": "Hello from the server",
  "data": { "type": "TEST" }
}
```

`fid` is the Firebase Installation ID the FCM SDK hands the app on registration (on iOS, via `messaging:didReceiveRegistration:` with `FirebaseMessagingInstallationIdEnabled` set in Info.plist). `title`, `body` and `data` follow the same rules as broadcast.

| Status | Body                                                                                                             |
| ------ | ---------------------------------------------------------------------------------------------------------------- |
| 200    | `{ "success": true, "message": "Notification sent successfully.", "messageId": "..." }`                          |
| 400    | `{ "success": false, "message": "fid is required." }`, `"Invalid fid."`, or a title/body/data validation message |
| 404    | `{ "success": false, "message": "Device is no longer registered." }`                                             |
| 500    | `{ "success": false, "message": "Failed to send notification." }`                                                |

## Testing

```bash
curl -X POST http://localhost:3000/notifications/broadcast \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Notification",
    "body": "Testing FCM topic broadcast.",
    "data": { "type": "TEST" }
  }'
```

Validation check (expect 400):

```bash
curl -X POST http://localhost:3000/notifications/broadcast \
  -H "Content-Type: application/json" -d '{"title": ""}'
```

To check end-to-end delivery, run the app on a device so it subscribes to `fma_all_users`, then send the curl request above. With the app in the background, the notification should show up in the system tray.
d2-3l3E4ROqtcwnIEDZ_8u
