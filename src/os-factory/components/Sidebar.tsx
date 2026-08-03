import React from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import { NAVIGATION_CONFIG } from '../config/navigation';
import { APP_METADATA } from '../config/constants';
import { NavigationItem } from './ui/NavigationItem';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle }) => {
  const mainNavItems = NAVIGATION_CONFIG.filter((item) => item.section !== 'footer');
  const footerNavItems = NAVIGATION_CONFIG.filter((item) => item.section === 'footer');

  return (
    <aside
      id="app-sidebar"
      className={`bg-slate-900 text-slate-100 flex flex-col border-r border-slate-800 transition-all duration-200 z-30 shrink-0 ${
        isOpen ? 'w-64' : 'w-20'
      }`}
    >
      {/* Brand Header */}
      <div
        id="sidebar-brand"
        className="h-16 border-b border-slate-800 flex items-center justify-between px-5 shrink-0"
      >
        <div className="flex items-center space-x-3 overflow-hidden">
          <div className="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center shrink-0">
            <div className="w-4 h-4 bg-white rounded-sm" />
          </div>
          {isOpen && (
            <div className="flex flex-col min-w-0">
              <span className="text-white font-bold tracking-tight text-base truncate">
                {APP_METADATA.NAME}
              </span>
              <span className="text-[10px] text-slate-400 font-mono tracking-wider truncate">
                FACTORY PLATFORM
              </span>
            </div>
          )}
        </div>

        <button
          id="sidebar-toggle-button"
          onClick={onToggle}
          className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-md transition-colors shrink-0 cursor-pointer"
          title={isOpen ? 'Collapse Navigation' : 'Expand Navigation'}
          aria-label={isOpen ? 'Collapse Navigation' : 'Expand Navigation'}
        >
          {isOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>

      {/* Main Navigation Links */}
      <nav id="sidebar-navigation" className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
        {mainNavItems.map((item) => (
          <NavigationItem key={item.id} item={item} isOpen={isOpen} />
        ))}
      </nav>

      {/* Footer Navigation Section */}
      {footerNavItems.length > 0 && (
        <div id="sidebar-footer" className="p-4 border-t border-slate-800 shrink-0">
          {footerNavItems.map((item) => (
            <NavLink
              key={item.id}
              id={`nav-link-${item.id}`}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-white bg-slate-800'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                } ${!isOpen ? 'justify-center px-0' : ''}`
              }
              title={!isOpen ? item.title : undefined}
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isOpen ? 'mr-3' : ''
                    } ${isActive ? 'bg-indigo-400' : 'bg-slate-600'}`}
                  />
                  {isOpen ? (
                    <span className="truncate">{item.title}</span>
                  ) : (
                    <Settings className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      )}
    </aside>
  );
};
