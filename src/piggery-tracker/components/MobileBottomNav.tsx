import React from 'react';
import { LayoutDashboard, ShoppingCart, Receipt, Printer, Settings } from 'lucide-react';
import { NavTabType } from './Header';

interface MobileBottomNavProps {
  activeTab: NavTabType;
  onTabChange: (tab: NavTabType) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'monitoring' as const, label: 'Sales', icon: ShoppingCart },
    { id: 'expenses' as const, label: 'Expenses', icon: Receipt },
    { id: 'voucher' as const, label: 'Docs', icon: Printer },
    { id: 'settings' as const, label: 'Settings', icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#EAF0EB] dark:bg-[#1E271C] text-[#2D3A2A] dark:text-[#FAF9F6] border-t border-[#D0DAD1] dark:border-[#3E4E3B] shadow-lg md:hidden print:hidden">
      <div className="grid grid-cols-5 h-16">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => onTabChange(t.id)}
              className={`flex flex-col items-center justify-center min-h-[48px] w-full transition-all cursor-pointer ${
                isActive
                  ? 'text-[#2D3A2A] dark:text-[#8BA888] font-bold bg-[#DCE5DE] dark:bg-[#3E4E3B]/50'
                  : 'text-[#5C6A5A] dark:text-[#A0988A] hover:text-[#2D3A2A]'
              }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'scale-110 text-[#2D3A2A] dark:text-[#8BA888]' : ''}`} />
              <span className="text-[10px] tracking-tight">{t.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
