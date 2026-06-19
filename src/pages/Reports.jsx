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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, MapPin, Clock, User } from 'lucide-react';
import { format } from 'date-fns';
import { base44 as sdk } from '@/api/base44Client';

const categories = ['pothole', 'streetlight', 'water_leak', 'noise', 'illegal_dumping', 'graffiti', 'tree_hazard', 'sidewalk_damage', 'other'];

export default function Reports() {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({ title: '', category: 'pothole', description: '', location: '', priority: 'medium', reporter_name: '', reporter_email: '' });
  const queryClient = useQueryClient();

  const { data: reports = [], isLoading } = useQuery({
    queryKey: ['reports'],
    queryFn: () => base44.entities.CitizenReport.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CitizenReport.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['reports'] }); setOpen(false); setForm({ title: '', category: 'pothole', description: '', location: '', priority: 'medium', reporter_name: '', reporter_email: '' }); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CitizenReport.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reports'] }),
  });

  const filtered = filter === 'all' ? reports : reports.filter(r => r.status === filter);

  return (
    <div className="space-y-6">
      <PageHeader title="Citizen Reports" subtitle={`${reports.filter(r => r.status === 'submitted').length} new reports pending review`}>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" />New Report</Button></DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Submit Citizen Report</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Title</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Brief summary of the issue" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Category</Label>
                  <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{categories.map(c => <SelectItem key={c} value={c}>{c.replace(/_/g, ' ')}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Priority</Label>
                  <Select value={form.priority} onValueChange={v => setForm({ ...form, priority: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{['low', 'medium', 'high', 'urgent'].map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label>Location</Label><Input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Address or nearest landmark" /></div>
              <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Detailed description of the issue" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Your Name</Label><Input value={form.reporter_name} onChange={e => setForm({ ...form, reporter_name: e.target.value })} /></div>
                <div><Label>Email</Label><Input value={form.reporter_email} onChange={e => setForm({ ...form, reporter_email: e.target.value })} /></div>
              </div>
              <Button className="w-full" onClick={() => createMutation.mutate(form)} disabled={!form.title || !form.location || !form.description}>Submit Report</Button>
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList>
          <TabsTrigger value="all">All ({reports.length})</TabsTrigger>
          <TabsTrigger value="submitted">New ({reports.filter(r => r.status === 'submitted').length})</TabsTrigger>
          <TabsTrigger value="in_progress">In Progress ({reports.filter(r => r.status === 'in_progress').length})</TabsTrigger>
          <TabsTrigger value="resolved">Resolved ({reports.filter(r => r.status === 'resolved').length})</TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 && !isLoading ? (
        <EmptyState title="No reports found" message="Citizens can submit reports about city issues." />
      ) : (
        <div className="grid gap-4">
          {filtered.map(report => (
            <Card key={report.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-sm">{report.title}</h3>
                      <StatusBadge status={report.priority} />
                      <StatusBadge status={report.status} />
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{report.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{report.location}</span>
                      <span className="capitalize">{report.category?.replace(/_/g, ' ')}</span>
                      {report.reporter_name && <span className="flex items-center gap-1"><User className="w-3 h-3" />{report.reporter_name}</span>}
                      {report.created_date && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{format(new Date(report.created_date), 'MMM d, h:mm a')}</span>}
                    </div>
                  </div>
                  {report.status !== 'resolved' && report.status !== 'closed' && (
                    <div className="flex gap-2 shrink-0">
                      {report.status === 'submitted' && (
                        <Button size="sm" variant="outline" onClick={() => updateMutation.mutate({ id: report.id, data: { status: 'under_review' } })}>Review</Button>
                      )}
                      {(report.status === 'submitted' || report.status === 'under_review') && (
                        <Button size="sm" variant="outline" onClick={() => updateMutation.mutate({ id: report.id, data: { status: 'in_progress' } })}>Start Work</Button>
                      )}
                      <Button size="sm" variant="secondary" onClick={() => updateMutation.mutate({ id: report.id, data: { status: 'resolved' } })}>Resolve</Button>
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