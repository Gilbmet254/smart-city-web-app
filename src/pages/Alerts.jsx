import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';
import EmptyState from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, AlertTriangle, Clock, MapPin, Bell } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const alertTypes = ['weather', 'fire', 'flood', 'earthquake', 'power_outage', 'water_contamination', 'gas_leak', 'civil', 'other'];
const severities = ['advisory', 'watch', 'warning', 'emergency'];

const severityColors = {
  advisory: 'border-l-blue-400',
  watch: 'border-l-amber-400',
  warning: 'border-l-orange-500',
  emergency: 'border-l-red-500',
};

export default function Alerts() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', type: 'weather', severity: 'advisory', message: '', affected_areas: '' });
  const queryClient = useQueryClient();

  const { data: alerts = [], isLoading } = useQuery({
    queryKey: ['alerts'],
    queryFn: () => base44.entities.EmergencyAlert.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.EmergencyAlert.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['alerts'] }); setOpen(false); setForm({ title: '', type: 'weather', severity: 'advisory', message: '', affected_areas: '' }); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.EmergencyAlert.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['alerts'] }),
  });

  const active = alerts.filter(a => a.status === 'active');
  const past = alerts.filter(a => a.status !== 'active');

  return (
    <div className="space-y-6">
      <PageHeader title="Emergency Alerts" subtitle={`${active.length} active alerts`}>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="bg-destructive hover:bg-destructive/90"><Plus className="w-4 h-4 mr-2" />Issue Alert</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Issue Emergency Alert</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Title</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Alert title" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Type</Label>
                  <Select value={form.type} onValueChange={v => setForm({ ...form, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{alertTypes.map(t => <SelectItem key={t} value={t}>{t.replace(/_/g, ' ')}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Severity</Label>
                  <Select value={form.severity} onValueChange={v => setForm({ ...form, severity: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{severities.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label>Affected Areas</Label><Input value={form.affected_areas} onChange={e => setForm({ ...form, affected_areas: e.target.value })} placeholder="Districts or areas affected" /></div>
              <div><Label>Message</Label><Textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="Detailed alert message for citizens" /></div>
              <Button className="w-full bg-destructive hover:bg-destructive/90" onClick={() => createMutation.mutate(form)} disabled={!form.title || !form.message}>Issue Alert</Button>
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {active.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Active Alerts</h2>
          {active.map(alert => (
            <Card key={alert.id} className={cn("border-l-4 hover:shadow-md transition-shadow", severityColors[alert.severity])}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Bell className="w-4 h-4 text-destructive animate-pulse" />
                      <h3 className="font-semibold text-sm">{alert.title}</h3>
                      <StatusBadge status={alert.severity} />
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">{alert.message}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span className="capitalize">{alert.type?.replace(/_/g, ' ')}</span>
                      {alert.affected_areas && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{alert.affected_areas}</span>}
                      {alert.created_date && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{format(new Date(alert.created_date), 'MMM d, h:mm a')}</span>}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button size="sm" variant="outline" onClick={() => updateMutation.mutate({ id: alert.id, data: { status: 'expired' } })}>Expire</Button>
                    <Button size="sm" variant="destructive" onClick={() => updateMutation.mutate({ id: alert.id, data: { status: 'cancelled' } })}>Cancel</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {past.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Past Alerts</h2>
          {past.map(alert => (
            <Card key={alert.id} className="opacity-60 hover:opacity-80 transition-opacity">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-sm">{alert.title}</h3>
                  <StatusBadge status={alert.severity} />
                  <StatusBadge status={alert.status} />
                </div>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{alert.message}</p>
                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                  <span className="capitalize">{alert.type?.replace(/_/g, ' ')}</span>
                  {alert.affected_areas && <span>{alert.affected_areas}</span>}
                  {alert.created_date && <span>{format(new Date(alert.created_date), 'MMM d, yyyy')}</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {alerts.length === 0 && !isLoading && (
        <EmptyState title="No alerts" message="Issue emergency alerts when needed." />
      )}
    </div>
  );
}