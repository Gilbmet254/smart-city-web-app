import React from 'react';
import StatCard from '@/components/shared/StatCard';
import { Car, Trash2, Zap, MessageSquareWarning, Building2, Leaf, AlertTriangle, Users } from 'lucide-react';

export default function QuickStats({ incidents, reports, alerts, infrastructure }) {
  const activeIncidents = incidents?.filter(i => i.status === 'active').length || 0;
  const openReports = reports?.filter(r => r.status !== 'resolved' && r.status !== 'closed').length || 0;
  const activeAlerts = alerts?.filter(a => a.status === 'active').length || 0;
  const criticalInfra = infrastructure?.filter(i => i.condition === 'critical' || i.condition === 'poor').length || 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Active Traffic Incidents"
        value={activeIncidents}
        icon={Car}
        change={12}
        trend="down"
        changeLabel="vs last week"
      />
      <StatCard
        title="Open Citizen Reports"
        value={openReports}
        icon={MessageSquareWarning}
        change={8}
        trend="up"
        changeLabel="vs last week"
      />
      <StatCard
        title="Active Alerts"
        value={activeAlerts}
        icon={AlertTriangle}
        iconColor="text-amber-600"
      />
      <StatCard
        title="Infrastructure at Risk"
        value={criticalInfra}
        icon={Building2}
        change={3}
        trend="down"
        changeLabel="improving"
      />
    </div>
  );
}