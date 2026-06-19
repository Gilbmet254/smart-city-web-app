import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Wind, Thermometer, Droplets, Volume2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

function getAqiBg(aqi) {
  if (aqi <= 50) return 'bg-emerald-500';
  if (aqi <= 100) return 'bg-amber-500';
  if (aqi <= 150) return 'bg-orange-500';
  return 'bg-red-500';
}

function getAqiLabel(aqi) {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy (Sensitive)';
  return 'Unhealthy';
}

export default function Environment() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ station_name: '', district: '', aqi: 0, temperature: 0, humidity: 0, noise_level: 0, pm25: 0, pm10: 0 });
  const queryClient = useQueryClient();

  const { data: readings = [], isLoading } = useQuery({
    queryKey: ['env'],
    queryFn: () => base44.entities.EnvironmentalReading.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.EnvironmentalReading.create({
      ...data, aqi: Number(data.aqi), temperature: Number(data.temperature),
      humidity: Number(data.humidity), noise_level: Number(data.noise_level),
      pm25: Number(data.pm25), pm10: Number(data.pm10),
    }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['env'] }); setOpen(false); },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Environmental Monitoring" subtitle="Air quality, temperature, humidity, and noise levels">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" />Add Reading</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Environmental Reading</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Station Name</Label><Input value={form.station_name} onChange={e => setForm({ ...form, station_name: e.target.value })} /></div>
                <div><Label>District</Label><Input value={form.district} onChange={e => setForm({ ...form, district: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>AQI</Label><Input type="number" value={form.aqi} onChange={e => setForm({ ...form, aqi: e.target.value })} /></div>
                <div><Label>Temperature (°C)</Label><Input type="number" value={form.temperature} onChange={e => setForm({ ...form, temperature: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Humidity (%)</Label><Input type="number" value={form.humidity} onChange={e => setForm({ ...form, humidity: e.target.value })} /></div>
                <div><Label>Noise (dB)</Label><Input type="number" value={form.noise_level} onChange={e => setForm({ ...form, noise_level: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>PM2.5</Label><Input type="number" value={form.pm25} onChange={e => setForm({ ...form, pm25: e.target.value })} /></div>
                <div><Label>PM10</Label><Input type="number" value={form.pm10} onChange={e => setForm({ ...form, pm10: e.target.value })} /></div>
              </div>
              <Button className="w-full" onClick={() => createMutation.mutate(form)} disabled={!form.station_name || !form.district}>Add Reading</Button>
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {readings.length === 0 && !isLoading ? (
        <EmptyState title="No environmental data" message="Add station readings to monitor environmental conditions." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {readings.map(r => (
            <Card key={r.id} className="hover:shadow-md transition-shadow overflow-hidden">
              <div className={cn("h-1", getAqiBg(r.aqi))} />
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-sm">{r.station_name}</h3>
                    <p className="text-xs text-muted-foreground">{r.district}</p>
                  </div>
                  <div className={cn("px-2 py-1 rounded-full text-xs font-medium text-white", getAqiBg(r.aqi))}>
                    AQI {r.aqi}
                  </div>
                </div>
                <p className="text-xs font-medium mb-3">{getAqiLabel(r.aqi)}</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-2 p-2 rounded-md bg-muted/50">
                    <Thermometer className="w-3.5 h-3.5 text-orange-500" />
                    <div><p className="text-xs text-muted-foreground">Temp</p><p className="text-sm font-semibold">{r.temperature}°C</p></div>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-md bg-muted/50">
                    <Droplets className="w-3.5 h-3.5 text-blue-500" />
                    <div><p className="text-xs text-muted-foreground">Humidity</p><p className="text-sm font-semibold">{r.humidity}%</p></div>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-md bg-muted/50">
                    <Volume2 className="w-3.5 h-3.5 text-purple-500" />
                    <div><p className="text-xs text-muted-foreground">Noise</p><p className="text-sm font-semibold">{r.noise_level} dB</p></div>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-md bg-muted/50">
                    <Wind className="w-3.5 h-3.5 text-teal-500" />
                    <div><p className="text-xs text-muted-foreground">PM2.5</p><p className="text-sm font-semibold">{r.pm25}</p></div>
                  </div>
                </div>
                {r.created_date && (
                  <p className="text-xs text-muted-foreground mt-3">{format(new Date(r.created_date), 'MMM d, yyyy h:mm a')}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}