'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { DashboardLayout } from '@/components/DashboardLayout';
import { SettingsTab } from '@/components/SettingsTab';
import { TelemetrySkeletonGrid } from '@/components/ui/Primitives';

function SettingsPageContent() {
  const searchParams = useSearchParams();
  const [currentRepo, setCurrentRepo] = useState<string>(
    searchParams.get('repo') || 'Gopalkrishna10845445/devpulse-ai'
  );

  return (
    <DashboardLayout
      activeSection="settings"
      currentRepo={currentRepo}
      onSelectRepo={setCurrentRepo}
    >
      <div className="stagger-fade-up">
        <SettingsTab />
      </div>
    </DashboardLayout>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-bg p-8">
          <TelemetrySkeletonGrid rows={3} />
        </div>
      }
    >
      <SettingsPageContent />
    </Suspense>
  );
}
