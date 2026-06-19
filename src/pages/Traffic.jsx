import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, MapPin, Clock } from 'lucide-react';
import { format } from 'date-fns';
import EmptyState from '@/components/shared/EmptyState';

export default function Traffic() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', location: '', type: 'accident', severity: 'medium', description: '' });
  const queryClient = useQueryClient();

  const { data: incidents = [], isLoading } = useQuery({
    queryKey: ['incidents'],
    queryFn: () => base44.entities.TrafficIncident.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.TrafficIncident.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['incidents'] }); setOpen(false); setForm({ title: '', location: '', type: 'accident', severity: 'medium', description: '' }); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TrafficIncident.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['incidents'] }),
  });

  const activeCount = incidents.filter(i => i.status === 'active').length;
  const criticalCount = incidents.filter(i => i.severity === 'critical' || i.severity === 'high').length;

  return (
    <div className="space-y-6">
      <PageHeader title="Traffic Monitoring" subtitle={`${activeCount} active incidents · ${criticalCount} high severity`}>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" />Report Incident</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Report Traffic Incident</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Title</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Multi-car collision on Main St" /></div>
              <div><Label>Location</Label><Input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Street or intersection" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Type</Label>
                  <Select value={form.type} onValueChange={v => setForm({ ...form, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['accident', 'congestion', 'road_work', 'signal_malfunction', 'flooding', 'other'].map(t => (
                        <SelectItem key={t} value={t}>{t.replace(/_/g, ' ')}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Severity</Label>
                  <Select value={form.severity} onValueChange={v => setForm({ ...form, severity: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['low', 'medium', 'high', 'critical'].map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
              <Button className="w-full" onClick={() => createMutation.mutate(form)} disabled={!form.title || !form.location}>Create Incident</Button>
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {incidents.length === 0 && !isLoading ? (
        <EmptyState title="No traffic incidents" message="Report incidents to start monitoring traffic." />
      ) : (
        <div className="grid gap-4">
          {incidents.map(incident => (
            <Card key={incident.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-sm">{incident.title}</h3>
                      <StatusBadge status={incident.severity} />
                      <StatusBadge status={incident.status} />
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{incident.location}</span>
                      <span className="capitalize">{incident.type?.replace(/_/g, ' ')}</span>
                      {incident.created_date && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{format(new Date(incident.created_date), 'MMM d, h:mm a')}</span>}
                    </div>
                    {incident.description && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{incident.description}</p>}
                  </div>
                  {incident.status !== 'resolved' && (
                    <div className="flex gap-2 shrink-0">
                      {incident.status === 'active' && (
                        <Button size="sm" variant="outline" onClick={() => updateMutation.mutate({ id: incident.id, data: { status: 'responding' } })}>Respond</Button>
                      )}
                      <Button size="sm" variant="secondary" onClick={() => updateMutation.mutate({ id: incident.id, data: { status: 'resolved' } })}>Resolve</Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}