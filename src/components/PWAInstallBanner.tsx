import React, { useState } from 'react';
import { Download, WifiOff, Sparkles, X, Info, CheckCircle2, RefreshCw, Share2, Database } from 'lucide-react';

interface PWAInstallBannerProps {
  isInstallable: boolean;
  isInstalled: boolean;
  isOnline: boolean;
  hasUpdate: boolean;
  isIOS?: boolean;
  showIOSInstallGuide?: boolean;
  pendingSyncCount?: number;
  onInstall: () => void;
  onUpdate: () => void;
  onOpenSettings: () => void;
  onOpenIOSGuide?: () => void;
}

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({
  isInstallable,
  isInstalled,
  isOnline,
  hasUpdate,
  isIOS,
  showIOSInstallGuide,
  pendingSyncCount = 0,
  onInstall,
  onUpdate,
  onOpenSettings,
  onOpenIOSGuide,
}) => {
  const [dismissed, setDismissed] = useState<boolean>(false);

  if (dismissed) return null;

  return (
    <div className="bg-slate-950 border-b border-indigo-900/60 text-slate-100 text-xs py-2 px-4 shadow-lg sticky top-16 z-20">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Status & Messaging */}
        <div className="flex items-center gap-2.5 min-w-0">
          {!isOnline ? (
            <div className="flex items-center gap-2 text-amber-300 font-bold bg-amber-950/80 border border-amber-800/80 px-2.5 py-1 rounded-lg shrink-0 animate-pulse">
              <WifiOff className="w-3.5 h-3.5" />
              <span>Offline Mode Active (IndexedDB Persistent)</span>
            </div>
          ) : hasUpdate ? (
            <div className="flex items-center gap-2 text-indigo-300 font-bold bg-indigo-950/90 border border-indigo-800 px-2.5 py-1 rounded-lg shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>New PWA Version Available</span>
            </div>
          ) : pendingSyncCount > 0 ? (
            <div className="flex items-center gap-2 text-amber-300 font-semibold bg-amber-950/60 border border-amber-800/80 px-2.5 py-1 rounded-lg shrink-0">
              <Database className="w-3.5 h-3.5 text-amber-400" />
              <span>{pendingSyncCount} Offline Drafts Queued in IndexedDB</span>
            </div>
          ) : showIOSInstallGuide ? (
            <div className="flex items-center gap-2 text-indigo-200 font-semibold shrink-0">
              <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center font-bold text-white text-xs">
                📱
              </div>
              <span className="font-bold text-white">Install on iOS Safari</span>
              <span className="hidden md:inline text-slate-400 text-[11px]">
                • Tap Share ➔ Add to Home Screen for Standalone Mode
              </span>
            </div>
          ) : isInstallable ? (
            <div className="flex items-center gap-2 text-indigo-200 font-semibold shrink-0">
              <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center font-bold text-white text-xs">
                📲
              </div>
              <span className="font-bold text-white">Install Publishing Hub App</span>
              <span className="hidden md:inline text-slate-400 text-[11px]">
                • Standalone app, Web Push Alerts & IndexedDB offline cache
              </span>
            </div>
          ) : isInstalled ? (
            <div className="flex items-center gap-2 text-emerald-400 font-semibold shrink-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Running as Standalone PWA</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="font-medium">PWA Offline & Web Push Enabled</span>
            </div>
          )}
        </div>

        {/* Right: Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {hasUpdate && (
            <button
              type="button"
              onClick={onUpdate}
              className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-lg shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Update App</span>
            </button>
          )}

          {showIOSInstallGuide && onOpenIOSGuide && (
            <button
              type="button"
              onClick={onOpenIOSGuide}
              className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-lg shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>iOS Install Guide</span>
            </button>
          )}

          {isInstallable && (
            <button
              type="button"
              onClick={onInstall}
              className="flex items-center gap-1.5 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install App</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSettings}
            className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg border border-slate-700 font-medium transition-colors cursor-pointer"
            title="PWA Status, Web Push & IndexedDB Info"
          >
            <Info className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">PWA Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="p-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            aria-label="Dismiss banner"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
