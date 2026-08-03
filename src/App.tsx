import React, { useState, useEffect } from 'react';
import { PublishingStudio } from './components/PublishingStudio';
import { DigitalResources } from './components/DigitalResources';
import { OSFactoryModule } from './os-factory/OSFactoryModule';
import { PersonalVaultModule } from './personal-vault/PersonalVaultModule';
import { PiggeryTrackerModule } from './piggery-tracker/PiggeryTrackerModule';
import { SalesExpensesModule } from './sales-expenses/SalesExpensesModule';
import { GlobalHeader } from './components/GlobalHeader';
import { UnifiedExitModal, getModuleName } from './components/UnifiedExitModal';
import { ExitedScreen } from './components/ExitedScreen';
import { usePWA } from './pwa/usePWA';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { PWASettingsModal } from './components/PWASettingsModal';
import { IOSInstallGuideModal } from './components/IOSInstallGuideModal';

export type AppModule = 'publishing-studio' | 'digital-resources' | 'os-factory' | 'personal-vault' | 'piggery-tracker' | 'sales-expenses';

export default function App() {
  const [activeModule, setActiveModule] = useState<AppModule>('publishing-studio');
  const [searchQuery, setSearchQuery] = useState('');
  const [darkMode, setDarkMode] = useState(true);
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [isExited, setIsExited] = useState(false);
  const [isPWAModalOpen, setIsPWAModalOpen] = useState(false);
  const [isIOSGuideOpen, setIsIOSGuideOpen] = useState(false);

  // PWA Infrastructure Hook
  const {
    isInstallable,
    isInstalled,
    isOnline,
    hasUpdate,
    storageInfo,
    isIOS,
    showIOSInstallGuide,
    notificationPermission,
    pushSubscription,
    isSubscribingPush,
    pendingSyncCount,
    subscribeToPushNotifications,
    sendTestNotification,
    promptInstall,
    updateServiceWorker,
    clearCache,
    syncOfflineQueue,
  } = usePWA();

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleConfirmExit = () => {
    setIsExitModalOpen(false);
    setIsExited(true);
  };

  const handleReEnter = () => {
    setIsExited(false);
  };

  if (isExited) {
    return (
      <ExitedScreen
        moduleName={getModuleName(activeModule)}
        onReEnter={handleReEnter}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 antialiased transition-colors duration-200">
      {/* Global Navigation Header Overhaul */}
      <GlobalHeader
        activeModule={activeModule}
        setActiveModule={setActiveModule}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onOpenExitModal={() => setIsExitModalOpen(true)}
        onOpenPWAModal={() => setIsPWAModalOpen(true)}
        isOnline={isOnline}
        isInstallable={isInstallable}
      />

      {/* Progressive Web App Top Notification & Install Banner */}
      <PWAInstallBanner
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isOnline={isOnline}
        hasUpdate={hasUpdate}
        isIOS={isIOS}
        showIOSInstallGuide={showIOSInstallGuide}
        pendingSyncCount={pendingSyncCount}
        onInstall={promptInstall}
        onUpdate={updateServiceWorker}
        onOpenSettings={() => setIsPWAModalOpen(true)}
        onOpenIOSGuide={() => setIsIOSGuideOpen(true)}
      />

      {/* Workspace View Router */}
      <div className="flex-1 min-w-0">
        {activeModule === 'publishing-studio' && <PublishingStudio />}
        {activeModule === 'digital-resources' && <DigitalResources />}
        {activeModule === 'os-factory' && <OSFactoryModule />}
        {activeModule === 'personal-vault' && <PersonalVaultModule searchQuery={searchQuery} />}
        {activeModule === 'piggery-tracker' && <PiggeryTrackerModule onExitModule={() => setIsExitModalOpen(true)} />}
        {activeModule === 'sales-expenses' && <SalesExpensesModule onExitModule={() => setIsExitModalOpen(true)} />}
      </div>

      {/* PWA Settings & Storage Info Modal */}
      <PWASettingsModal
        isOpen={isPWAModalOpen}
        onClose={() => setIsPWAModalOpen(false)}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isOnline={isOnline}
        hasUpdate={hasUpdate}
        storageInfo={storageInfo}
        isIOS={isIOS}
        notificationPermission={notificationPermission}
        pushSubscription={pushSubscription}
        isSubscribingPush={isSubscribingPush}
        pendingSyncCount={pendingSyncCount}
        onInstall={promptInstall}
        onUpdate={updateServiceWorker}
        onClearCache={clearCache}
        onSubscribePush={subscribeToPushNotifications}
        onSendTestNotification={() => sendTestNotification()}
        onSyncOfflineQueue={syncOfflineQueue}
        onOpenIOSGuide={() => {
          setIsPWAModalOpen(false);
          setIsIOSGuideOpen(true);
        }}
      />

      {/* iOS Safari Guided Install Fallback Modal */}
      <IOSInstallGuideModal
        isOpen={isIOSGuideOpen}
        onClose={() => setIsIOSGuideOpen(false)}
      />

      {/* Unified Exit Confirmation Modal */}
      <UnifiedExitModal
        isOpen={isExitModalOpen}
        activeModule={activeModule}
        onClose={() => setIsExitModalOpen(false)}
        onConfirmExit={handleConfirmExit}
      />
    </div>
  );
}
