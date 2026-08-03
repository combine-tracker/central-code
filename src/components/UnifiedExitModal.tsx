import React from 'react';
import { LogOut, AlertTriangle, X, CheckCircle2 } from 'lucide-react';
import { AppModule } from '../App';

interface UnifiedExitModalProps {
  isOpen: boolean;
  activeModule: AppModule;
  onClose: () => void;
  onConfirmExit: () => void;
}

export const getModuleName = (module: AppModule): string => {
  switch (module) {
    case 'publishing-studio':
      return 'Publishing Studio';
    case 'digital-resources':
      return 'Digital Resources';
    case 'os-factory':
      return 'OS Factory';
    case 'personal-vault':
      return 'Personal Vault & Monitor';
    case 'piggery-tracker':
      return 'Piggery Monitoring & Settlement';
    case 'sales-expenses':
      return 'Sales & Expenses Monitoring App';
    default:
      return 'Workspace';
  }
};

export const UnifiedExitModal: React.FC<UnifiedExitModalProps> = ({
  isOpen,
  activeModule,
  onClose,
  onConfirmExit,
}) => {
  if (!isOpen) return null;

  const moduleName = getModuleName(activeModule);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="unified-exit-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 animate-fadeIn"
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5 relative my-auto max-h-[92dvh] overflow-y-auto">
        {/* Close Button */}
        <button
          type="button"
          id="unified-exit-modal-close-btn"
          onClick={onClose}
          aria-label="Close exit confirmation modal"
          className="absolute top-4 right-4 p-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Icon & Title */}
        <div className="flex items-center gap-3 pr-8">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 shadow-inner">
            <LogOut className="w-6 h-6" />
          </div>
          <div>
            <h3 id="unified-exit-modal-title" className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
              Exit {moduleName}?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Confirm leaving your current workspace session.
            </p>
          </div>
        </div>

        {/* Soft Yellow/Orange Warning Card */}
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200/90 dark:border-amber-800/60 rounded-2xl p-4 text-xs space-y-2 text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-2 font-bold text-amber-800 dark:text-amber-300">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>Are you sure you want to leave?</span>
          </div>
          <p className="leading-relaxed text-slate-700 dark:text-slate-300">
            Your files, prompts, assets, and items are automatically synchronized safely with Firebase Firestore.
          </p>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold pt-1">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>✓ Firebase Sync Active — no data will be lost.</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            id="unified-exit-modal-cancel-btn"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            id="unified-exit-modal-confirm-btn"
            onClick={onConfirmExit}
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-md shadow-rose-950/30 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>→ Yes, Leave {moduleName}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
