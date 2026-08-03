import React from 'react';
import {
  X,
  Smartphone,
  HardDrive,
  Wifi,
  WifiOff,
  RefreshCw,
  Trash2,
  CheckCircle2,
  Download,
  Bell,
  BellRing,
  Send,
  Database,
  Share2,
  Loader2,
  ListOrdered
} from 'lucide-react';
import { StorageInfo } from '../pwa/usePWA';

interface PWASettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isInstallable: boolean;
  isInstalled: boolean;
  isOnline: boolean;
  hasUpdate: boolean;
  storageInfo: StorageInfo | null;
  isIOS?: boolean;
  notificationPermission: NotificationPermission;
  pushSubscription: PushSubscription | null;
  isSubscribingPush: boolean;
  pendingSyncCount: number;
  onInstall: () => void;
  onUpdate: () => void;
  onClearCache: () => void;
  onSubscribePush: () => void;
  onSendTestNotification: () => void;
  onSyncOfflineQueue: () => void;
  onOpenIOSGuide: () => void;
}

export const PWASettingsModal: React.FC<PWASettingsModalProps> = ({
  isOpen,
  onClose,
  isInstallable,
  isInstalled,
  isOnline,
  hasUpdate,
  storageInfo,
  isIOS,
  notificationPermission,
  pushSubscription,
  isSubscribingPush,
  pendingSyncCount,
  onInstall,
  onUpdate,
  onClearCache,
  onSubscribePush,
  onSendTestNotification,
  onSyncOfflineQueue,
  onOpenIOSGuide,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl text-slate-100 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xl shadow-md shrink-0 font-bold">
              📲
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white font-outfit tracking-tight">
                Progressive Web App (PWA) Dashboard
              </h2>
              <p className="text-xs text-slate-400 font-jakarta">
                Web Push, IndexedDB Offline Storage & Standalone Controls
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6 overflow-y-auto font-jakarta">
          {/* Status Grid */}
          <div className="grid grid-cols-2 gap-3">
            {/* Install Status */}
            <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
                <span>App Installation</span>
                <Smartphone className="w-4 h-4 text-indigo-400" />
              </div>
              <div>
                {isInstalled ? (
                  <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Standalone App</span>
                  </div>
                ) : (
                  <div className="text-slate-200 font-bold text-sm">
                    Browser Window
                  </div>
                )}
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {isInstalled ? 'Running as native PWA' : isIOS ? 'iOS Safari Install Available' : 'Ready to install'}
                </p>
              </div>
            </div>

            {/* Network Status */}
            <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
                <span>Network Status</span>
                {isOnline ? (
                  <Wifi className="w-4 h-4 text-emerald-400" />
                ) : (
                  <WifiOff className="w-4 h-4 text-amber-400" />
                )}
              </div>
              <div>
                <div className={`font-bold text-sm ${isOnline ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {isOnline ? 'Online' : 'Offline Mode'}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {isOnline ? 'Connected to server' : 'Serving from IndexedDB & SW cache'}
                </p>
              </div>
            </div>
          </div>

          {/* 1. Web Push Notifications Section */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
                <BellRing className="w-4 h-4 text-purple-400" />
                <span>Web Push Notifications</span>
              </div>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                  notificationPermission === 'granted'
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    : notificationPermission === 'denied'
                    ? 'bg-rose-950 text-rose-400 border border-rose-800'
                    : 'bg-amber-950 text-amber-400 border border-amber-800'
                }`}
              >
                {notificationPermission}
              </span>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Receive real-time push alerts for new children's book releases, character prompt updates, and catalog changes, even when the browser is closed.
            </p>

            {notificationPermission === 'denied' && (
              <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-800/80 text-rose-200 text-xs space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-rose-300">
                  <span>🔒 Why is Notification Permission DENIED?</span>
                </div>
                <p className="text-[11px] text-rose-300/90 leading-relaxed">
                  Your browser or site settings currently block notifications for this address. Browsers prevent sites from re-prompting once blocked. To enable notifications:
                </p>
                <ol className="text-[11px] text-rose-200 list-decimal pl-4 space-y-0.5">
                  <li>Click the lock or settings icon in your browser's URL address bar.</li>
                  <li>Locate <strong>Notifications</strong> and change it to <strong>Allow</strong>.</li>
                  <li>Refresh this page to re-enable push notifications!</li>
                </ol>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {notificationPermission !== 'granted' ? (
                <button
                  type="button"
                  onClick={onSubscribePush}
                  disabled={isSubscribingPush}
                  className="flex items-center gap-2 px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  {isSubscribingPush ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Bell className="w-3.5 h-3.5" />
                  )}
                  <span>Request Permission & Enable Push</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold bg-emerald-950/60 border border-emerald-800/80 px-3 py-1.5 rounded-xl">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Push Subscribed</span>
                  </div>
                  <button
                    type="button"
                    onClick={onSendTestNotification}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Test Notification</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 2. IndexedDB Dynamic Storage & Offline Queue Section */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
                <Database className="w-4 h-4 text-indigo-400" />
                <span>IndexedDB Dynamic Storage</span>
              </div>
              <span className="text-xs font-mono text-indigo-300 font-bold">
                {storageInfo ? `${storageInfo.usageMB} MB` : 'IndexedDB Ready'}
              </span>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Stores books, character assets, and AI prompts directly in IndexedDB. Any edits or drafts made while offline are automatically queued in IndexedDB and synced upon reconnection.
            </p>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <ListOrdered className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Pending Offline Action Queue:</span>
                <strong className="text-white font-mono">{pendingSyncCount} items</strong>
              </div>
              {pendingSyncCount > 0 && isOnline && (
                <button
                  type="button"
                  onClick={onSyncOfflineQueue}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white font-bold text-[11px] rounded-lg transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Sync Queue Now</span>
                </button>
              )}
            </div>
          </div>

          {/* iOS Safari Guided Fallback Button */}
          {isIOS && !isInstalled && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/80 to-purple-950/80 border border-indigo-800/80 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Share2 className="w-4 h-4 text-indigo-400" />
                  <span>iOS Safari Installation Guide</span>
                </div>
                <p className="text-[11px] text-slate-300">
                  Follow 3 simple steps to add Publishing Hub to your iOS Home Screen.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenIOSGuide}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-xs transition-all shrink-0 cursor-pointer"
              >
                View Instructions
              </button>
            </div>
          )}
        </div>

        {/* Modal Footer / Actions */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {isInstallable && !isInstalled && (
              <button
                type="button"
                onClick={() => {
                  onInstall();
                  onClose();
                }}
                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Install PWA</span>
              </button>
            )}

            {hasUpdate && (
              <button
                type="button"
                onClick={onUpdate}
                className="flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Update App</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClearCache}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              title="Clear cached files"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              <span>Clear Cache</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
