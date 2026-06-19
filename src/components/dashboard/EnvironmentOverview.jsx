import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Wind, Thermometer, Droplets, Volume2 } from 'lucide-react';
import { cn } from '@/lib/utils';

function getAqiLevel(aqi) {
  if (aqi <= 50) return { label: 'Good', color: 'text-emerald-600', bg: 'bg-emerald-50' };
  if (aqi <= 100) return { label: 'Moderate', color: 'text-amber-600', bg: 'bg-amber-50' };
  if (aqi <= 150) return { label: 'Unhealthy for Sensitive', color: 'text-orange-600', bg: 'bg-orange-50' };
  return { label: 'Unhealthy', color: 'text-red-600', bg: 'bg-red-50' };
}

export default function EnvironmentOverview({ readings }) {
  if (!readings || readings.length === 0) {
    return (
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-heading">Environment</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-6">No environmental data</p>
        </CardContent>
      </Card>
    );
  }

  const avgAqi = Math.round(readings.reduce((s, r) => s + (r.aqi || 0), 0) / readings.length);
  const avgTemp = Math.round(readings.reduce((s, r) => s + (r.temperature || 0), 0) / readings.length);
  const avgHumidity = Math.round(readings.reduce((s, r) => s + (r.humidity || 0), 0) / readings.length);
  const avgNoise = Math.round(readings.reduce((s, r) => s + (r.noise_level || 0), 0) / readings.length);
  const aqiLevel = getAqiLevel(avgAqi);

  const metrics = [
    { label: 'Air Quality Index', value: avgAqi, sub: aqiLevel.label, icon: Wind, color: aqiLevel.color, bg: aqiLevel.bg },
    { label: 'Temperature', value: `${avgTemp}°C`, icon: Thermometer, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Humidity', value: `${avgHumidity}%`, icon: Droplets, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Noise Level', value: `${avgNoise} dB`, icon: Volume2, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-heading">Environment</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {metrics.map((m) => (
            <div key={m.label} className="p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2 mb-2">
                <div className={cn("p-1.5 rounded-md", m.bg)}>
                  <m.icon className={cn("w-3.5 h-3.5", m.color)} />
                </div>
              </div>
              <p className="text-lg font-bold font-heading">{m.value}</p>
              <p className="text-xs text-muted-foreground">{m.label}</p>
              {m.sub && <p className={cn("text-xs font-medium mt-0.5", m.color)}>{m.sub}</p>}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}