import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';
import EmptyState from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Plus, Zap, Droplets, Flame, Wifi } from 'lucide-react';
import { cn } from '@/lib/utils';

const utilityIcons = { electricity: Zap, water: Droplets, gas: Flame, internet: Wifi };
const utilityColors = { electricity: 'text-amber-500', water: 'text-blue-500', gas: 'text-orange-500', internet: 'text-violet-500' };

export default function Utilities() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ utility_type: 'electricity', district: '', consumption: 0, capacity: 0, unit: 'kWh', cost_per_unit: 0 });
  const queryClient = useQueryClient();

  const { data: readings = [], isLoading } = useQuery({
    queryKey: ['utilities'],
    queryFn: () => base44.entities.UtilityReading.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.UtilityReading.create({ ...data, consumption: Number(data.consumption), capacity: Number(data.capacity), cost_per_unit: Number(data.cost_per_unit) }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['utilities'] }); setOpen(false); },
  });

  const grouped = readings.reduce((acc, r) => {
    if (!acc[r.utility_type]) acc[r.utility_type] = [];
    acc[r.utility_type].push(r);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <PageHeader title="Utility Management" subtitle="Monitor electricity, water, gas, and internet usage">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" />Add Reading</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Utility Reading</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Utility Type</Label>
                <Select value={form.utility_type} onValueChange={v => setForm({ ...form, utility_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['electricity', 'water', 'gas', 'internet'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>District</Label><Input value={form.district} onChange={e => setForm({ ...form, district: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Consumption</Label><Input type="number" value={form.consumption} onChange={e => setForm({ ...form, consumption: e.target.value })} /></div>
                <div><Label>Capacity</Label><Input type="number" value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Unit</Label><Input value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} /></div>
                <div><Label>Cost/Unit</Label><Input type="number" step="0.01" value={form.cost_per_unit} onChange={e => setForm({ ...form, cost_per_unit: e.target.value })} /></div>
              </div>
              <Button className="w-full" onClick={() => createMutation.mutate(form)} disabled={!form.district}>Add Reading</Button>
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {readings.length === 0 && !isLoading ? (
        <EmptyState title="No utility readings" message="Add readings to monitor utility usage across districts." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.entries(grouped).map(([type, items]) => {
            const Icon = utilityIcons[type] || Zap;
            const color = utilityColors[type] || 'text-primary';
            return (
              <Card key={type} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base capitalize">
                    <Icon className={cn("w-5 h-5", color)} />
                    {type}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {items.map(reading => {
                    const usage = reading.capacity > 0 ? Math.round((reading.consumption / reading.capacity) * 100) : 0;
                    return (
                      <div key={reading.id} className="p-3 rounded-lg bg-muted/50 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{reading.district}</span>
                          <StatusBadge status={reading.status} />
                        </div>
                        <div className="flex items-center gap-3">
                          <Progress value={usage} className="h-1.5 flex-1" />
                          <span className="text-xs font-mono text-muted-foreground">{usage}%</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {reading.consumption} / {reading.capacity} {reading.unit}
                          {reading.cost_per_unit > 0 && ` · $${(reading.consumption * reading.cost_per_unit).toFixed(2)}`}
                        </p>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}