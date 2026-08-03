import React from 'react';
import { NavLink } from 'react-router-dom';
import { NavigationItem as NavItemType } from '../../types';
import {
  LayoutDashboard,
  FileCode2,
  Cpu,
  Bot,
  FolderKanban,
  BookOpen,
  Settings,
  Boxes,
} from 'lucide-react';

const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard,
  FileCode2,
  Cpu,
  Bot,
  FolderKanban,
  BookOpen,
  Settings,
};

interface NavigationItemProps {
  item: NavItemType;
  isOpen: boolean;
}

export const NavigationItem: React.FC<NavigationItemProps> = ({ item, isOpen }) => {
  const Icon = iconMap[item.iconName] || Boxes;

  return (
    <NavLink
      id={`nav-link-${item.id}`}
      to={item.path}
      end={item.path === '/'}
      className={({ isActive }) =>
        `flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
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
            <Icon className="w-4 h-4 text-slate-400 shrink-0" />
          )}
        </>
      )}
    </NavLink>
  );
};
