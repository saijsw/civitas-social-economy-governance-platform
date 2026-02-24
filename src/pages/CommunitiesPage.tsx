import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api-client';
import type { Community } from '@shared/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Users, ShieldCheck, Plus } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { X } from 'lucide-react';
export function CommunitiesPage() {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (formData: {name: string, description: string}) => 
      api('/api/communities', { 
        method: 'POST', 
        body: JSON.stringify(formData) 
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communities'] });
      setOpen(false);
      setName('');
      setDescription('');
      toast.success('Community created! +5 REP');
    }
  });
  const { data: communities, isLoading } = useQuery({
    queryKey: ['communities'],
    queryFn: () => api<Community[]>('/api/communities')
  });
  const filtered = communities?.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.description.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">Discover Communities</h1>
            <p className="text-muted-foreground">Find groups that align with your values and interests.</p>
          </div>
          <Button className="rounded-full gap-2" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Create Community
          </Button>
        </header>
        <div className="relative mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search for tags, names, or goals..." 
            className="pl-10 h-12 rounded-2xl bg-muted/50 border-none shadow-none focus-visible:ring-1"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className='rounded-2xl max-w-md'>
            <DialogHeader>
              <DialogTitle>Create New Community</DialogTitle>
              <DialogDescription>Build a space for value-aligned citizens.</DialogDescription>
            </DialogHeader>
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                if(!name.trim()) return;
                createMutation.mutate({name: name.trim(), description: description.trim()});
              }} 
              className='space-y-4'
            >
              <div className='space-y-2'>
                <Label>Name</Label>
                <Input 
                  placeholder='e.g. Digital Rights' 
                  value={name} 
                  onChange={e=>setName(e.target.value)} 
                />
              </div>
              <div className='space-y-2'>
                <Label>Description</Label>
                <Textarea 
                  placeholder='What is this community about...' 
                  value={description} 
                  onChange={e=>setDescription(e.target.value)} 
                />
              </div>
              <DialogFooter>
                <Button type='button' variant='outline' onClick={()=>setOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  type='submit' 
                  className='rounded-full' 
                  disabled={createMutation.isPending || !name.trim()}
                >
                  {createMutation.isPending ? 'Creating...' : 'Create'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="p-6 space-y-4">
                <Skeleton className="h-12 w-12 rounded-xl" />
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-12 w-full" />
              </Card>
            ))
          ) : (
            filtered?.map((c) => (
              <Link key={c.id} to={`/app/communities/${c.id}`}>
                <Card className="group hover:border-primary/40 transition-all duration-300 cursor-pointer overflow-hidden h-full flex flex-col">
                  <div 
                    className="h-2 w-full" 
                    style={{ backgroundColor: c.bannerColor || 'hsl(var(--primary))' }} 
                  />
                  <CardHeader className="p-6 pb-2">
                    <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center font-bold text-xl text-primary mb-4">
                      {c.name[0]}
                    </div>
                    <CardTitle className="text-xl font-bold group-hover:text-primary transition-colors">
                      {c.name}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 mt-2">
                      {c.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-6 pt-4 flex-1 flex flex-col justify-end">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
                      <div className="flex items-center gap-1.5">
                        <Users className="h-4 w-4" />
                        <span>{c.memberCount} citizens</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="h-4 w-4" />
                        <span>{c.reputationRequired}+ REP</span>
                      </div>
                    </div>
                    <Button variant="outline" className="w-full rounded-full group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                      View Hub
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}