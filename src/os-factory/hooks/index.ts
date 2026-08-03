import { useState } from 'react';

/**
 * Custom hook to manage sidebar state for desktop and mobile responsive viewports
 */
export function useSidebarState(initialOpen = true) {
  const [isOpen, setIsOpen] = useState(initialOpen);

  const toggle = () => setIsOpen((prev) => !prev);
  const close = () => setIsOpen(false);
  const open = () => setIsOpen(true);

  return {
    isOpen,
    toggle,
    close,
    open,
  };
}
