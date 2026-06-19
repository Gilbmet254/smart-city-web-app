import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import StatusBadge from '@/components/shared/StatusBadge';
import { Car, MessageSquareWarning, AlertTriangle, Building2 } from 'lucide-react';
import { format } from 'date-fns';

const iconMap = {
  traffic: Car,
  report: MessageSquareWarning,
  alert: AlertTriangle,
  infra: Building2,
};

export default function RecentActivity({ incidents, reports, alerts }) {
  const activities = [
    ...(incidents || []).map(i => ({ ...i, _type: 'traffic', _date: i.created_date })),
    ...(reports || []).map(r => ({ ...r, _type: 'report', _date: r.created_date })),
    ...(alerts || []).map(a => ({ ...a, _type: 'alert', _date: a.created_date })),
  ]
    .sort((a, b) => new Date(b._date) - new Date(a._date))
    .slice(0, 8);

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-heading">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">No recent activity</p>
        ) : (
          <div className="space-y-3">
            {activities.map((item, idx) => {
              const Icon = iconMap[item._type] || Car;
              return (
                <div key={idx} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="p-1.5 rounded-md bg-muted shrink-0 mt-0.5">
                    <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {item.location || item.affected_areas || ''}
                      {item._date && ` · ${format(new Date(item._date), 'MMM d, h:mm a')}`}
                    </p>
                  </div>
                  <StatusBadge status={item.status || item.severity} />
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}