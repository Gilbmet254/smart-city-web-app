import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';
import EmptyState from '@/components/shared/EmptyState';
import StatCard from '@/components/shared/StatCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Plus, Trash2, Truck, MapPin, Route } from 'lucide-react';

export default function Waste() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ route_name: '', zone: 'north', waste_type: 'general', total_bins: 0, driver_name: '', vehicle_id: '' });
  const queryClient = useQueryClient();

  const { data: routes = [], isLoading } = useQuery({
    queryKey: ['routes'],
    queryFn: () => base44.entities.WasteRoute.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.WasteRoute.create({ ...data, total_bins: Number(data.total_bins) }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['routes'] }); setOpen(false); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.WasteRoute.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['routes'] }),
  });

  const completed = routes.filter(r => r.status === 'completed').length;
  const inProgress = routes.filter(r => r.status === 'in_progress').length;

  return (
    <div className="space-y-6">
      <PageHeader title="Waste Management" subtitle="Collection routes and scheduling">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" />Add Route</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Collection Route</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Route Name</Label><Input value={form.route_name} onChange={e => setForm({ ...form, route_name: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Zone</Label>
                  <Select value={form.zone} onValueChange={v => setForm({ ...form, zone: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{['north', 'south', 'east', 'west', 'central'].map(z => <SelectItem key={z} value={z}>{z}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Waste Type</Label>
                  <Select value={form.waste_type} onValueChange={v => setForm({ ...form, waste_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{['general', 'recycling', 'organic', 'hazardous'].map(w => <SelectItem key={w} value={w}>{w}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Total Bins</Label><Input type="number" value={form.total_bins} onChange={e => setForm({ ...form, total_bins: e.target.value })} /></div>
                <div><Label>Driver</Label><Input value={form.driver_name} onChange={e => setForm({ ...form, driver_name: e.target.value })} /></div>
              </div>
              <div><Label>Vehicle ID</Label><Input value={form.vehicle_id} onChange={e => setForm({ ...form, vehicle_id: e.target.value })} /></div>
              <Button className="w-full" onClick={() => createMutation.mutate(form)} disabled={!form.route_name}>Create Route</Button>
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Routes" value={routes.length} icon={Route} />
        <StatCard title="In Progress" value={inProgress} icon={Truck} />
        <StatCard title="Completed" value={completed} icon={Trash2} change={completed > 0 ? Math.round((completed / Math.max(routes.length, 1)) * 100) : 0} trend="up" changeLabel="completion rate" />
      </div>

      {routes.length === 0 && !isLoading ? (
        <EmptyState title="No collection routes" message="Create routes to optimize waste collection." />
      ) : (
        <div className="grid gap-4">
          {routes.map(route => {
            const progress = route.total_bins > 0 ? Math.round((route.bins_collected / route.total_bins) * 100) : 0;
            return (
              <Card key={route.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-sm">{route.route_name}</h3>
                        <StatusBadge status={route.status} />
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1 capitalize"><MapPin className="w-3 h-3" />{route.zone}</span>
                        <span className="capitalize">{route.waste_type}</span>
                        {route.driver_name && <span>Driver: {route.driver_name}</span>}
                        {route.vehicle_id && <span>Vehicle: {route.vehicle_id}</span>}
                      </div>
                      <div className="flex items-center gap-3 mt-3">
                        <Progress value={progress} className="h-1.5 flex-1" />
                        <span className="text-xs font-mono text-muted-foreground">{route.bins_collected || 0}/{route.total_bins || 0} bins</span>
                      </div>
                    </div>
                    {route.status !== 'completed' && (
                      <div className="flex gap-2 shrink-0">
                        {route.status === 'scheduled' && (
                          <Button size="sm" variant="outline" onClick={() => updateMutation.mutate({ id: route.id, data: { status: 'in_progress' } })}>Start</Button>
                        )}
                        <Button size="sm" variant="secondary" onClick={() => updateMutation.mutate({ id: route.id, data: { status: 'completed', bins_collected: route.total_bins } })}>Complete</Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}