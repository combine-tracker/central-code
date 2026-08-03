import { useState, useEffect, useCallback } from 'react';
import { processOfflineQueue, getPendingOfflineQueue } from './db';

export interface StorageInfo {
  usage: number; // in bytes
  quota: number; // in bytes
  usageMB: string;
  quotaMB: string;
  percentUsed: string;
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function usePWA() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState<boolean>(false);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [hasUpdate, setHasUpdate] = useState<boolean>(false);
  const [storageInfo, setStorageInfo] = useState<StorageInfo | null>(null);

  // iOS Specific Detection
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [showIOSInstallGuide, setShowIOSInstallGuide] = useState<boolean>(false);

  // Push Notification State
  const [pushSubscription, setPushSubscription] = useState<PushSubscription | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  );
  const [isSubscribingPush, setIsSubscribingPush] = useState<boolean>(false);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);

  // Detect Display Mode & Platform (iOS)
  const checkDisplayModeAndDevice = useCallback(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes('android-app://');
    setIsInstalled(isStandalone);

    // iOS Detection
    const userAgent = window.navigator.userAgent || '';
    const iosDevice = /iPad|iPhone|iPod/.test(userAgent) && !(window as any).MSStream;
    setIsIOS(iosDevice);

    // If on iOS and NOT in standalone mode, enable the iOS guided fallback trigger
    if (iosDevice && !isStandalone) {
      setShowIOSInstallGuide(true);
    } else {
      setShowIOSInstallGuide(false);
    }
  }, []);

  // Storage Estimator
  const updateStorageEstimate = useCallback(async () => {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      try {
        const estimate = await navigator.storage.estimate();
        const usage = estimate.usage || 0;
        const quota = estimate.quota || 0;
        const usageMB = (usage / (1024 * 1024)).toFixed(1);
        const quotaMB = (quota / (1024 * 1024)).toFixed(0);
        const percentUsed = quota > 0 ? ((usage / quota) * 100).toFixed(1) : '0';

        setStorageInfo({
          usage,
          quota,
          usageMB,
          quotaMB,
          percentUsed,
        });
      } catch (err) {
        console.warn('Could not retrieve storage estimate:', err);
      }
    }
  }, []);

  // Update Offline Sync Queue Count
  const checkOfflineQueueCount = useCallback(async () => {
    try {
      const pending = await getPendingOfflineQueue();
      setPendingSyncCount(pending.length);
    } catch (e) {
      console.warn('Error reading offline queue count:', e);
    }
  }, []);

  // Sync Offline Actions to Backend
  const syncOfflineQueue = useCallback(async () => {
    if (!navigator.onLine) return;
    try {
      const result = await processOfflineQueue(async (queueItem) => {
        // Post action payload to backend
        try {
          const res = await fetch('/api/sync/offline-actions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ actions: [queueItem] }),
          });
          return res.ok;
        } catch (e) {
          return false;
        }
      });

      console.log('[PWA Sync] Offline sync completed:', result);
      await checkOfflineQueueCount();
    } catch (err) {
      console.error('[PWA Sync] Offline sync failed:', err);
    }
  }, [checkOfflineQueueCount]);

  useEffect(() => {
    checkDisplayModeAndDevice();

    // Register Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then(async (reg) => {
          console.log('[PWA] Service Worker registered successfully:', reg);
          setSwRegistration(reg);

          // Check if already subscribed to Push
          try {
            const existingSub = await reg.pushManager.getSubscription();
            if (existingSub) {
              setPushSubscription(existingSub);
            }
          } catch (e) {
            console.warn('Error checking existing push subscription:', e);
          }

          // Listen for SW updates
          reg.onupdatefound = () => {
            const installingWorker = reg.installing;
            if (installingWorker) {
              installingWorker.onstatechange = () => {
                if (installingWorker.state === 'installed') {
                  if (navigator.serviceWorker.controller) {
                    console.log('[PWA] New version ready.');
                    setHasUpdate(true);
                  }
                }
              };
            }
          };
        })
        .catch((err) => {
          console.error('[PWA] Service Worker registration failed:', err);
        });
    }

    // Install Prompt Handler (Chrome/Android/Edge/Desktop)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstallable(false);
      setIsInstalled(true);
      setShowIOSInstallGuide(false);
      console.log('[PWA] App installed successfully!');
    };

    const handleOnline = () => {
      setIsOnline(true);
      syncOfflineQueue();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    updateStorageEstimate();
    checkOfflineQueueCount();

    if (navigator.onLine) {
      syncOfflineQueue();
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [checkDisplayModeAndDevice, updateStorageEstimate, checkOfflineQueueCount, syncOfflineQueue]);

  // Request Notification Permissions & Subscribe to Web Push
  const subscribeToPushNotifications = async (): Promise<boolean> => {
    if (!('Notification' in window) || !('serviceWorker' in navigator) || !swRegistration) {
      alert('Web Push Notifications are not supported in this browser.');
      return false;
    }

    setIsSubscribingPush(true);
    try {
      const perm = await Notification.requestPermission();
      setNotificationPermission(perm);

      if (perm !== 'granted') {
        alert('Notification permission was not granted.');
        setIsSubscribingPush(false);
        return false;
      }

      // Fetch VAPID key from Express backend
      const res = await fetch('/api/push/vapid-key');
      const data = await res.json();
      const vapidPublicKey = data.publicKey;

      if (!vapidPublicKey) {
        throw new Error('VAPID public key not retrieved from server');
      }

      const applicationServerKey = urlBase64ToUint8Array(vapidPublicKey);
      const subscription = await swRegistration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      });

      setPushSubscription(subscription);

      // Save subscription on Express Backend
      await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subscription),
      });

      console.log('[PWA Web Push] Subscribed successfully!');
      setIsSubscribingPush(false);
      return true;
    } catch (err: any) {
      console.error('[PWA Web Push] Subscription error:', err);
      alert(`Push Notification Subscription failed: ${err.message || err}`);
      setIsSubscribingPush(false);
      return false;
    }
  };

  // Dispatch Test Push Notification via Backend
  const sendTestNotification = async (title?: string, body?: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/push/send-notification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title || '📖 Remix Kids Publishing Hub',
          body: body || 'New children’s book series catalog items and character model prompts are ready!',
          icon: '/icon-192.png',
          url: '/',
        }),
      });

      const data = await res.json();
      console.log('[PWA Web Push] Dispatch response:', data);
      return res.ok;
    } catch (err) {
      console.error('[PWA Web Push] Test dispatch error:', err);
      return false;
    }
  };

  // Trigger Native Install Prompt
  const promptInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      setIsInstallable(false);
      if (outcome === 'accepted') {
        setIsInstalled(true);
        return true;
      }
    } else if (isIOS) {
      setShowIOSInstallGuide(true);
    }
    return false;
  };

  // Force SW update
  const updateServiceWorker = () => {
    if (swRegistration && swRegistration.waiting) {
      swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
      window.location.reload();
    } else if (swRegistration) {
      swRegistration.update();
    }
  };

  // Clear PWA caches & IndexedDB
  const clearCache = async () => {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await updateStorageEstimate();
    }
  };

  return {
    isInstallable,
    isInstalled,
    isOnline,
    hasUpdate,
    storageInfo,
    isIOS,
    showIOSInstallGuide,
    setShowIOSInstallGuide,
    pushSubscription,
    notificationPermission,
    isSubscribingPush,
    pendingSyncCount,
    subscribeToPushNotifications,
    sendTestNotification,
    promptInstall,
    updateServiceWorker,
    clearCache,
    updateStorageEstimate,
    syncOfflineQueue,
    checkOfflineQueueCount,
  };
}
