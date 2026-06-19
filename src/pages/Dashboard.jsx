import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/shared/PageHeader';
import QuickStats from '@/components/dashboard/QuickStats';
import RecentActivity from '@/components/dashboard/RecentActivity';
import EnvironmentOverview from '@/components/dashboard/EnvironmentOverview';
import WasteOverview from '@/components/dashboard/WasteOverview';

export default function Dashboard() {
  const { data: incidents = [] } = useQuery({ queryKey: ['incidents'], queryFn: () => base44.entities.TrafficIncident.list('-created_date', 20) });
  const { data: reports = [] } = useQuery({ queryKey: ['reports'], queryFn: () => base44.entities.CitizenReport.list('-created_date', 20) });
  const { data: alerts = [] } = useQuery({ queryKey: ['alerts'], queryFn: () => base44.entities.EmergencyAlert.list('-created_date', 10) });
  const { data: infrastructure = [] } = useQuery({ queryKey: ['infrastructure'], queryFn: () => base44.entities.Infrastructure.list() });
  const { data: envReadings = [] } = useQuery({ queryKey: ['env'], queryFn: () => base44.entities.EnvironmentalReading.list('-created_date', 10) });
  const { data: routes = [] } = useQuery({ queryKey: ['routes'], queryFn: () => base44.entities.WasteRoute.list('-created_date', 10) });

  return (
    <div className="space-y-6">
      <PageHeader title="City Dashboard" subtitle="Real-time overview of city operations" />
      <QuickStats incidents={incidents} reports={reports} alerts={alerts} infrastructure={infrastructure} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentActivity incidents={incidents} reports={reports} alerts={alerts} />
        </div>
        <EnvironmentOverview readings={envReadings} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WasteOverview routes={routes} />
      </div>
    </div>
  );
}