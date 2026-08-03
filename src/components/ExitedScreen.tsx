import React from 'react';
import { LogIn, CheckCircle, ShieldCheck } from 'lucide-react';

interface ExitedScreenProps {
  moduleName?: string;
  onReEnter: () => void;
}

export const ExitedScreen: React.FC<ExitedScreenProps> = ({
  moduleName = 'Publishing Studio',
  onReEnter,
}) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-2xl text-center space-y-6 relative z-10 backdrop-blur-md">
        {/* Brand logo */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-amber-500 flex items-center justify-center text-white text-3xl font-bold mx-auto shadow-lg shadow-indigo-950">
          ⚡
        </div>

        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            You Have Left {moduleName}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
            Your workspace session has ended safely. All your files, prompts, assets, and project updates have been securely synchronized with Firebase Firestore.
          </p>
        </div>

        {/* Security / Status feature list */}
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 text-left space-y-2.5 text-xs text-slate-300">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold">
            <CheckCircle className="w-4 h-4" />
            <span>Firebase Firestore Synchronized</span>
          </div>
          <div className="flex items-center gap-2 text-indigo-300 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Safe Workspace Exit Completed</span>
          </div>
        </div>

        {/* Re-enter Button */}
        <button
          type="button"
          id="reenter-workspace-btn"
          onClick={onReEnter}
          className="w-full flex items-center justify-center gap-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm py-3.5 px-6 rounded-2xl shadow-lg shadow-indigo-950 active:scale-98 transition-all cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          <span>Re-enter {moduleName}</span>
        </button>
      </div>
    </div>
  );
};
