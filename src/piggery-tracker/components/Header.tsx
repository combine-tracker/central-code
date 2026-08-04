import React from 'react';
import { Batch } from '../types';
import { PiggyBank, Plus, Printer, Tag, CheckCircle2, LayoutDashboard, ShoppingCart, Settings, Receipt } from 'lucide-react';

export type NavTabType = 'dashboard' | 'monitoring' | 'expenses' | 'voucher' | 'settings';

interface HeaderProps {
  batches: Batch[];
  activeBatchId: string;
  activeTab: NavTabType;
  onSelectBatch: (id: string) => void;
  onTabChange?: (tab: NavTabType) => void;
  onSelectTab?: (tab: NavTabType) => void;
  onOpenNewBatchModal: () => void;
  onOpenPrintModal?: () => void;
  onExitModule?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  batches,
  activeBatchId,
  activeTab,
  onSelectBatch,
  onTabChange,
  onSelectTab,
  onOpenNewBatchModal,
  onOpenPrintModal,
}) => {
  const handleTabClick = (tab: NavTabType) => {
    if (onTabChange) onTabChange(tab);
    if (onSelectTab) onSelectTab(tab);
  };

  const handlePrintClick = () => {
    if (onOpenPrintModal) {
      onOpenPrintModal();
    } else {
      handleTabClick('voucher');
    }
  };

  const navTabs = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'monitoring' as const, label: 'Batch Monitoring Sales', icon: ShoppingCart },
    { id: 'expenses' as const, label: 'Piggery Expenses', icon: Receipt },
    { id: 'voucher' as const, label: 'Printable Documents', icon: Printer },
    { id: 'settings' as const, label: 'Settings & Maintenance', icon: Settings },
  ];

  return (
    <header className="bg-[#EAF0EB] dark:bg-[#1E271C] text-[#2D3A2A] dark:text-[#FAF9F6] border-b border-[#D0DAD1] dark:border-[#3E4E3B] sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
          
          {/* Main Title & Subtitle */}
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-[#2D3A2A]/10 border border-[#2D3A2A]/15 text-[#2D3A2A] dark:text-[#8BA888] rounded-lg shrink-0">
              <PiggyBank className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-serif font-semibold tracking-tight text-[#2D3A2A] dark:text-[#FAF9F6]">
                  Piggery Monitoring
                </h1>
                <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full bg-[#2D3A2A]/10 text-[#2D3A2A] dark:text-[#8BA888] border border-[#2D3A2A]/15">
                  <CheckCircle2 className="w-3 h-3 text-emerald-700 dark:text-emerald-400" /> Firestore Synced
                </span>
              </div>
            </div>
          </div>

          {/* Batch Selector & Quick Actions */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
            {/* Batch Dropdown */}
            <div className="relative min-w-[170px]">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-[#5C6A5A] dark:text-[#8BA888]">
                <Tag className="w-3.5 h-3.5" />
              </div>
              <select
                value={activeBatchId}
                onChange={(e) => onSelectBatch(e.target.value)}
                className="w-full pl-8 pr-7 py-1.5 bg-white dark:bg-[#3E4E3B] border border-[#CBD5CC] dark:border-[#5A6E59] text-[#2D3A2A] dark:text-[#FAF9F6] text-xs font-semibold rounded-lg focus:ring-2 focus:ring-[#5A6E59] appearance-none cursor-pointer shadow-2xs"
              >
                {batches.length === 0 ? (
                  <option value="">No Batches Created</option>
                ) : (
                  batches.map((batch) => (
                    <option key={batch.id} value={batch.id} className="bg-white text-[#2D3A2A] dark:bg-[#2D3A2A] dark:text-white">
                      {batch.tag}
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* New Batch Button */}
            <button
              onClick={onOpenNewBatchModal}
              className="px-3 py-1.5 bg-[#2D3A2A] hover:bg-[#3E4E3B] text-white dark:bg-[#8BA888] dark:hover:bg-[#7a9977] dark:text-[#2D3A2A] text-xs font-bold rounded-lg transition-all flex items-center gap-1 shadow-2xs shrink-0 cursor-pointer"
              title="Create new butchering batch tag"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Batch</span>
            </button>

            {/* Quick Print Voucher Button */}
            <button
              onClick={handlePrintClick}
              className="px-3 py-1.5 bg-white dark:bg-[#3E4E3B] hover:bg-[#F2F6F3] dark:hover:bg-[#4d6049] border border-[#CBD5CC] dark:border-[#5A6E59] text-[#2D3A2A] dark:text-[#FAF9F6] text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 shrink-0 cursor-pointer shadow-2xs"
              title="Generate printable settlement receipt / voucher"
            >
              <Printer className="w-3.5 h-3.5 text-[#5C6A5A] dark:text-[#8BA888]" />
              <span className="hidden sm:inline">Quick Print</span>
            </button>
          </div>

        </div>

        {/* Tab Navigation Bar */}
        <div className="mt-2 pt-2 border-t border-[#D0DAD1] dark:border-[#3E4E3B] flex items-center justify-between overflow-x-auto pb-1">
          <div className="flex items-center gap-1.5 shrink-0">
            {navTabs.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => handleTabClick(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#2D3A2A] text-white dark:bg-[#8BA888] dark:text-[#2D3A2A] shadow-2xs'
                      : 'text-[#5C6A5A] dark:text-[#A0988A] hover:text-[#2D3A2A] dark:hover:text-[#FAF9F6] hover:bg-[#DCE5DE] dark:hover:bg-[#3E4E3B]/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

      </div>
    </header>
  );
};
