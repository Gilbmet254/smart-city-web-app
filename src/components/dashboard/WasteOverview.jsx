import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import StatusBadge from '@/components/shared/StatusBadge';

export default function WasteOverview({ routes }) {
  if (!routes || routes.length === 0) {
    return (
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-heading">Waste Collection</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-6">No routes scheduled</p>
        </CardContent>
      </Card>
    );
  }

  const todayRoutes = routes.slice(0, 5);

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-heading">Waste Collection</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {todayRoutes.map((route) => {
            const progress = route.total_bins > 0 ? Math.round((route.bins_collected / route.total_bins) * 100) : 0;
            return (
              <div key={route.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{route.route_name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{route.zone} · {route.waste_type}</p>
                  </div>
                  <StatusBadge status={route.status} />
                </div>
                <div className="flex items-center gap-3">
                  <Progress value={progress} className="h-1.5 flex-1" />
                  <span className="text-xs text-muted-foreground font-mono w-10 text-right">{progress}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}