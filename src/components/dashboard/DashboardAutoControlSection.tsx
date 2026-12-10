'use client';

import React from 'react';
import { EcAutoStatusCard } from '@/components/EcAutoStatusCard';
import { PhAutoStatusCard } from '@/components/PhAutoStatusCard';
import CropCalendar from '@/components/CropCalendar';

export interface DashboardAutoControlSectionProps {
  selectedDeviceId: string;
  /** PV unificado con Sensor cards (mergeHydroLiveState en page.tsx). */
  displayEc?: number | null;
  displayPh?: number | null;
}

export function DashboardAutoControlSection({
  selectedDeviceId,
  displayEc,
  displayPh,
}: DashboardAutoControlSectionProps) {
  if (!selectedDeviceId) return null;

  return (
    <>
      <EcAutoStatusCard deviceId={selectedDeviceId} liveEc={displayEc} />
      <PhAutoStatusCard deviceId={selectedDeviceId} livePh={displayPh} />
    </>
  );
}

export interface DashboardCropSectionProps {
  selectedDeviceId: string;
  userEmail: string;
}

export function DashboardCropSection({ selectedDeviceId, userEmail }: DashboardCropSectionProps) {
  return (
    <section className="mb-8">
      <CropCalendar deviceId={selectedDeviceId} userEmail={userEmail} />
    </section>
  );
}
