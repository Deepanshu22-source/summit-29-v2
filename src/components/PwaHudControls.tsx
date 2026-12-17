'use client';

import React, { useEffect, useState } from 'react';
import { playClickSfx, playQuestClearSfx } from '@/lib/gameSfx';
import { Download, WifiOff } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export default function PwaHudControls() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .catch(() => {});
    }

    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persist().catch(() => {});
    }

    const checkStandalone = () => {
      const standaloneMatch = window.matchMedia(
        '(display-mode: standalone)'
      ).matches;
      const iosStandalone = Boolean(
        (window.navigator as Navigator & { standalone?: boolean }).standalone
      );
      setIsInstalled(standaloneMatch || iosStandalone);
    };
    checkStandalone();

    setIsOnline(navigator.onLine);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
      playQuestClearSfx();
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  async function handleInstallClick() {
    if (!deferredPrompt) return;
    playClickSfx();
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  }

  return (
    <>
      {!isOnline && (
        <span
          className="inline-flex items-center gap-1 rounded-xl border-2 border-[#142e32] bg-[#fff0c2] px-2 py-1 font-pixel text-[9px] font-bold text-[#8f5b00]"
          title="Offline Mode Active — All progress & schedules still save locally!"
        >
          <WifiOff className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">OFFLINE</span>
        </span>
      )}

      {!isInstalled && deferredPrompt && (
        <button
          type="button"
          onClick={handleInstallClick}
          className="rpg-btn-primary inline-flex items-center gap-1 px-2.5 py-1.5 text-xs"
          title="Install Summit 29 App"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Install App</span>
        </button>
      )}
    </>
  );
}
