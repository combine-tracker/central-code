import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import webpush from 'web-push';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory subscription store for demonstration & PWA broadcasting
const subscriptions: webpush.PushSubscription[] = [];

// Configure Web Push VAPID keys
let vapidKeys = {
  publicKey: process.env.VAPID_PUBLIC_KEY || '',
  privateKey: process.env.VAPID_PRIVATE_KEY || '',
};

if (!vapidKeys.publicKey || !vapidKeys.privateKey) {
  const generated = webpush.generateVAPIDKeys();
  vapidKeys = {
    publicKey: generated.publicKey,
    privateKey: generated.privateKey,
  };
  console.log('[PWA Server] Generated fresh VAPID key pair for Web Push');
}

try {
  webpush.setVapidDetails(
    'mailto:publishing-hub@example.com',
    vapidKeys.publicKey,
    vapidKeys.privateKey
  );
} catch (err) {
  console.warn('[PWA Server] VAPID Setup Warning:', err);
}

// ==========================================
// API Routes
// ==========================================

// Health Endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', pwa: true, timestamp: Date.now() });
});

// GET VAPID Public Key
app.get('/api/push/vapid-key', (req, res) => {
  res.json({ publicKey: vapidKeys.publicKey });
});

// POST Save Web Push Subscription
app.post('/api/push/subscribe', (req, res) => {
  const subscription: webpush.PushSubscription = req.body;

  if (!subscription || !subscription.endpoint) {
    res.status(400).json({ error: 'Invalid PushSubscription payload' });
    return;
  }

  // Avoid duplicate endpoints
  const exists = subscriptions.some((s) => s.endpoint === subscription.endpoint);
  if (!exists) {
    subscriptions.push(subscription);
    console.log(`[PWA Server] Registered new push subscription. Total: ${subscriptions.length}`);
  }

  res.status(201).json({ message: 'Push Subscription saved successfully', count: subscriptions.length });
});

// POST Dispatch Notification Payload to Subscribers
app.post('/api/push/send-notification', async (req, res) => {
  const { title, body, icon, url, tag } = req.body;

  const notificationPayload = JSON.stringify({
    title: title || 'Remix Kids Publishing Hub',
    body: body || 'New publishing item or AI prompt update!',
    icon: icon || '/icon-192.png',
    badge: '/favicon.svg',
    url: url || '/',
    tag: tag || 'publishing-hub-push',
  });

  console.log(`[PWA Server] Dispatching notification to ${subscriptions.length} subscribers...`);

  let successCount = 0;
  let failureCount = 0;

  const promises = subscriptions.map(async (sub, idx) => {
    try {
      await webpush.sendNotification(sub, notificationPayload);
      successCount++;
    } catch (err: any) {
      console.warn(`[PWA Server] Push send error for sub ${idx}:`, err.statusCode || err.message);
      failureCount++;
      // Clean up stale or expired subscriptions
      if (err.statusCode === 410 || err.statusCode === 404) {
        subscriptions.splice(idx, 1);
      }
    }
  });

  await Promise.all(promises);

  res.json({
    message: 'Notification dispatch process completed',
    sent: successCount,
    failed: failureCount,
    activeSubscriptions: subscriptions.length,
  });
});

// POST Sync Offline Queue Items
app.post('/api/sync/offline-actions', (req, res) => {
  const { actions } = req.body;
  if (!Array.isArray(actions)) {
    res.status(400).json({ error: 'Expected actions array' });
    return;
  }

  console.log(`[PWA Server] Received ${actions.length} offline actions to sync`);
  res.json({
    message: 'Offline queue actions synced with server',
    syncedCount: actions.length,
    timestamp: Date.now(),
  });
});

// ==========================================
// Vite Middleware & Static Serving Setup
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[PWA Server] Express full-stack server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
