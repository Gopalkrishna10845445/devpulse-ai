'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar, NavSection } from './Sidebar';
import { TopBar } from './TopBar';
import { CommandPalette } from './CommandPalette';
import { SessionProvider } from '@/lib/auth/useSession';

interface DashboardLayoutProps {
  children: React.ReactNode;
  activeSection: NavSection;
  onSelectSection?: (section: NavSection) => void;
  currentRepo?: string;
  onSelectRepo?: (repo: string) => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  activeSection,
  onSelectSection,
  currentRepo = 'Gopalkrishna10845445/devpulse-ai',
  onSelectRepo,
  onRefresh,
  isRefreshing = false,
}) => {
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  const handleGlobalKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      setIsCommandOpen((prev) => !prev);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [handleGlobalKeyDown]);

  const handleCommandNavigate = useCallback(
    (section: string) => {
      if (section === 'repositories') {
        router.push(`/repositories?repo=${encodeURIComponent(currentRepo)}`);
        return;
      }
      if (section === 'analytics') {
        router.push(`/analytics?repo=${encodeURIComponent(currentRepo)}`);
        return;
      }
      if (section === 'settings') {
        router.push(`/settings?repo=${encodeURIComponent(currentRepo)}`);
        return;
      }
      if (onSelectSection) {
        onSelectSection(section as NavSection);
      } else {
        router.push(`/dashboard?section=${encodeURIComponent(section)}&repo=${encodeURIComponent(currentRepo)}`);
      }
    },
    [currentRepo, onSelectSection, router]
  );

  return (
    <SessionProvider>
      <div className="min-h-screen bg-bg text-text-primary flex flex-col font-sans">
        <a
          href="#main-workspace"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-3 focus:py-1.5 focus:rounded-md focus:bg-primary focus:text-white focus:text-caption"
        >
          Skip to main content
        </a>

        <Sidebar
          activeSection={activeSection}
          onSelectSection={onSelectSection}
          currentRepo={currentRepo}
          isOpenMobile={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        <TopBar
          activeSection={activeSection}
          currentRepo={currentRepo}
          onSelectRepo={onSelectRepo}
          onNavigateSection={onSelectSection}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onOpenSearch={() => setIsCommandOpen(true)}
          onRefresh={onRefresh}
          isRefreshing={isRefreshing}
        />

        <main id="main-workspace" className="flex-1 lg:pl-sidebar-w pt-topbar-h pb-12 min-h-screen">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {children}
          </div>
        </main>

        <CommandPalette
          isOpen={isCommandOpen}
          onClose={() => setIsCommandOpen(false)}
          onNavigate={handleCommandNavigate}
          onSelectRepo={onSelectRepo}
        />
      </div>
    </SessionProvider>
  );
};
