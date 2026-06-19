import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';
import StatCard from '@/components/shared/StatCard';
import EmptyState from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Building2, Calendar, DollarSign, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';

const types = ['bridge', 'road', 'building', 'water_main', 'power_line', 'sewer', 'traffic_signal', 'park'];
const conditions = ['excellent', 'good', 'fair', 'poor', 'critical'];

export default function InfrastructurePage() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'road', district: '', condition: 'good', age_years: 0, maintenance_cost: 0, notes: '' });
  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['infrastructure'],
    queryFn: () => base44.entities.Infrastructure.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Infrastructure.create({ ...data, age_years: Number(data.age_years), maintenance_cost: Number(data.maintenance_cost) }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['infrastructure'] }); setOpen(false); },
  });

  const critical = items.filter(i => i.condition === 'critical' || i.condition === 'poor').length;
  const totalCost = items.reduce((s, i) => s + (i.maintenance_cost || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Infrastructure Analytics" subtitle="Asset condition monitoring and maintenance planning">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" />Add Asset</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Infrastructure Asset</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Name</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Type</Label>
                  <Select value={form.type} onValueChange={v => setForm({ ...form, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{types.map(t => <SelectItem key={t} value={t}>{t.replace(/_/g, ' ')}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Condition</Label>
                  <Select value={form.condition} onValueChange={v => setForm({ ...form, condition: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{conditions.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label>District</Label><Input value={form.district} onChange={e => setForm({ ...form, district: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Age (years)</Label><Input type="number" value={form.age_years} onChange={e => setForm({ ...form, age_years: e.target.value })} /></div>
                <div><Label>Maintenance Cost ($)</Label><Input type="number" value={form.maintenance_cost} onChange={e => setForm({ ...form, maintenance_cost: e.target.value })} /></div>
              </div>
              <div><Label>Notes</Label><Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></div>
              <Button className="w-full" onClick={() => createMutation.mutate(form)} disabled={!form.name || !form.district}>Add Asset</Button>
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Assets" value={items.length} icon={Building2} />
        <StatCard title="At Risk" value={critical} icon={AlertTriangle} iconColor="text-amber-600" />
        <StatCard title="Total Maintenance Cost" value={`$${totalCost.toLocaleString()}`} icon={DollarSign} />
      </div>

      {items.length === 0 && !isLoading ? (
        <EmptyState title="No infrastructure assets" message="Add assets to track their condition and maintenance." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(item => (
            <Card key={item.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-sm">{item.name}</h3>
                    <p className="text-xs text-muted-foreground capitalize mt-0.5">{item.type?.replace(/_/g, ' ')} · {item.district}</p>
                  </div>
                  <StatusBadge status={item.condition} />
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-2 rounded-md bg-muted/50">
                    <p className="text-muted-foreground">Age</p>
                    <p className="font-semibold">{item.age_years || 0} years</p>
                  </div>
                  <div className="p-2 rounded-md bg-muted/50">
                    <p className="text-muted-foreground">Maint. Cost</p>
                    <p className="font-semibold">${(item.maintenance_cost || 0).toLocaleString()}</p>
                  </div>
                </div>
                {item.last_inspection && (
                  <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />Last inspected: {format(new Date(item.last_inspection), 'MMM d, yyyy')}
                  </p>
                )}
                {item.notes && <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{item.notes}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}