import React from 'react';
import { X, Share2, PlusSquare, Smartphone, CheckCircle, ArrowDown } from 'lucide-react';

interface IOSInstallGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const IOSInstallGuideModal: React.FC<IOSInstallGuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl text-slate-100 flex flex-col font-jakarta">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-lg font-bold shadow-md">
              📱
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white font-outfit tracking-tight">
                Install on iOS Safari
              </h2>
              <p className="text-[11px] text-slate-400">
                Add to Home Screen for Standalone Mode
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Steps Body */}
        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-300 leading-relaxed">
            iOS Safari doesn't support automatic 1-click install banners, but you can easily install <strong className="text-indigo-300">Publishing Hub</strong> to your iPhone or iPad home screen in 3 quick steps:
          </p>

          <div className="space-y-3">
            {/* Step 1 */}
            <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-indigo-600/30 text-indigo-400 border border-indigo-500/40 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                1
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>Tap the Share Button</span>
                  <Share2 className="w-3.5 h-3.5 text-indigo-400 inline" />
                </div>
                <p className="text-[11px] text-slate-400">
                  Tap the <strong className="text-slate-200">Share icon</strong> at the bottom of your Safari navigation toolbar (or top right on iPad).
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-indigo-600/30 text-indigo-400 border border-indigo-500/40 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                2
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>Select "Add to Home Screen"</span>
                  <PlusSquare className="w-3.5 h-3.5 text-amber-400 inline" />
                </div>
                <p className="text-[11px] text-slate-400">
                  Scroll down the share menu options and tap <strong className="text-slate-200">"Add to Home Screen"</strong> (➕).
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-indigo-600/30 text-indigo-400 border border-indigo-500/40 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                3
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>Tap "Add" in Top Right</span>
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400 inline" />
                </div>
                <p className="text-[11px] text-slate-400">
                  Confirm by tapping <strong className="text-slate-200">Add</strong>. The icon will appear as an app on your home screen!
                </p>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-indigo-950/60 border border-indigo-900/80 flex items-center justify-between text-indigo-200 text-[11px]">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Launches fullscreen with offline caching support</span>
            </div>
            <ArrowDown className="w-4 h-4 text-indigo-400 animate-bounce" />
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
          >
            Got it, thanks!
          </button>
        </div>
      </div>
    </div>
  );
};
