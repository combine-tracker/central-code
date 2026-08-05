var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_web_push = __toESM(require("web-push"), 1);
var import_vite = require("vite");
var app = (0, import_express.default)();
var PORT = 3e3;
app.use(import_express.default.json());
var subscriptions = [];
var vapidKeys = {
  publicKey: process.env.VAPID_PUBLIC_KEY || "",
  privateKey: process.env.VAPID_PRIVATE_KEY || ""
};
if (!vapidKeys.publicKey || !vapidKeys.privateKey) {
  const generated = import_web_push.default.generateVAPIDKeys();
  vapidKeys = {
    publicKey: generated.publicKey,
    privateKey: generated.privateKey
  };
  console.log("[PWA Server] Generated fresh VAPID key pair for Web Push");
}
try {
  import_web_push.default.setVapidDetails(
    "mailto:publishing-hub@example.com",
    vapidKeys.publicKey,
    vapidKeys.privateKey
  );
} catch (err) {
  console.warn("[PWA Server] VAPID Setup Warning:", err);
}
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", pwa: true, timestamp: Date.now() });
});
app.get("/api/push/vapid-key", (req, res) => {
  res.json({ publicKey: vapidKeys.publicKey });
});
app.post("/api/push/subscribe", (req, res) => {
  const subscription = req.body;
  if (!subscription || !subscription.endpoint) {
    res.status(400).json({ error: "Invalid PushSubscription payload" });
    return;
  }
  const exists = subscriptions.some((s) => s.endpoint === subscription.endpoint);
  if (!exists) {
    subscriptions.push(subscription);
    console.log(`[PWA Server] Registered new push subscription. Total: ${subscriptions.length}`);
  }
  res.status(201).json({ message: "Push Subscription saved successfully", count: subscriptions.length });
});
app.post("/api/push/send-notification", async (req, res) => {
  const { title, body, icon, url, tag } = req.body;
  const notificationPayload = JSON.stringify({
    title: title || "Remix Kids Publishing Hub",
    body: body || "New publishing item or AI prompt update!",
    icon: icon || "/icon-192.png",
    badge: "/favicon.svg",
    url: url || "/",
    tag: tag || "publishing-hub-push"
  });
  console.log(`[PWA Server] Dispatching notification to ${subscriptions.length} subscribers...`);
  let successCount = 0;
  let failureCount = 0;
  const promises = subscriptions.map(async (sub, idx) => {
    try {
      await import_web_push.default.sendNotification(sub, notificationPayload);
      successCount++;
    } catch (err) {
      console.warn(`[PWA Server] Push send error for sub ${idx}:`, err.statusCode || err.message);
      failureCount++;
      if (err.statusCode === 410 || err.statusCode === 404) {
        subscriptions.splice(idx, 1);
      }
    }
  });
  await Promise.all(promises);
  res.json({
    message: "Notification dispatch process completed",
    sent: successCount,
    failed: failureCount,
    activeSubscriptions: subscriptions.length
  });
});
app.post("/api/sync/offline-actions", (req, res) => {
  const { actions } = req.body;
  if (!Array.isArray(actions)) {
    res.status(400).json({ error: "Expected actions array" });
    return;
  }
  console.log(`[PWA Server] Received ${actions.length} offline actions to sync`);
  res.json({
    message: "Offline queue actions synced with server",
    syncedCount: actions.length,
    timestamp: Date.now()
  });
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[PWA Server] Express full-stack server running at http://0.0.0.0:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
