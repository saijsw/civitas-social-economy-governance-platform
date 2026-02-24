import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Community, Post } from '@shared/types';
import { CreatePost } from '@/components/feed/CreatePost';
import { PostCard } from '@/components/feed/PostCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, ShieldCheck, Coins, ArrowLeft, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
export function CommunityHubPage() {
  const { id } = useParams<{ id: string }>();
  const { data: community, isLoading: isLoadingComm } = useQuery({
    queryKey: ['community', id],
    queryFn: () => api<Community>(`/api/communities/${id}`),
    enabled: !!id
  });
  const { data: posts, isLoading: isLoadingPosts } = useQuery({
    queryKey: ['posts', { communityId: id }],
    queryFn: () => api<Post[]>(`/api/posts?communityId=${id}`),
    enabled: !!id
  });
  if (isLoadingComm) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-8">
        <Skeleton className="h-48 w-full rounded-3xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }
  if (!community) return <div className="p-12 text-center">Community not found.</div>;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10">
        <Link to="/app/communities" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Communities
        </Link>
        {/* Community Header */}
        <div className="relative rounded-[2.5rem] overflow-hidden bg-background border border-border/50 shadow-soft mb-10">
          <div className="h-32 sm:h-48 w-full" style={{ backgroundColor: community.bannerColor || 'hsl(var(--primary))', opacity: 0.15 }} />
          <div className="p-6 sm:p-10 -mt-12 sm:-mt-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-end">
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl bg-background border-4 border-background shadow-xl flex items-center justify-center font-bold text-4xl text-primary">
                {community.name[0]}
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{community.name}</h1>
                  <Badge variant="outline" className="rounded-full px-3 py-1 bg-emerald-50 text-emerald-700 border-emerald-200">Active</Badge>
                </div>
                <p className="text-lg text-muted-foreground max-w-2xl">{community.description}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button size="lg" className="rounded-full px-8 shadow-primary hover:scale-105 transition-transform">
                Join Community
              </Button>
              <Button variant="outline" size="icon" className="h-12 w-12 rounded-full">
                <Info className="h-5 w-5" />
              </Button>
            </div>
          </div>
          <div className="px-6 sm:px-10 pb-10 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground uppercase tracking-widest font-bold mb-1">Citizens</span>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <span className="text-xl font-bold">{community.memberCount}</span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground uppercase tracking-widest font-bold mb-1">Treasury</span>
              <div className="flex items-center gap-2">
                <Coins className="h-4 w-4 text-amber-500" />
                <span className="text-xl font-bold">{community.treasuryBalance} <span className="text-xs font-normal text-muted-foreground">CIV</span></span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground uppercase tracking-widest font-bold mb-1">Entry REP</span>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span className="text-xl font-bold">{community.reputationRequired}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <CreatePost communityId={id} placeholder={`Share a thought with ${community.name}...`} />
            <div className="space-y-4">
              {isLoadingPosts ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-48 w-full rounded-2xl" />
                ))
              ) : posts?.length === 0 ? (
                <div className="text-center py-20 border-2 border-dashed rounded-3xl text-muted-foreground">
                  <p>Be the first to post in {community.name}!</p>
                </div>
              ) : (
                posts?.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))
              )}
            </div>
          </div>
          <div className="space-y-6">
            <Card className="rounded-3xl border-primary/5">
              <CardContent className="p-6">
                <h3 className="font-bold mb-4">About {community.name}</h3>
                <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
                  <p>This community was established to facilitate high-bandwidth coordination among value-aligned citizens.</p>
                  <p>Reputation is earned here through meaningful discourse and governance contributions.</p>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-3xl border-primary/5">
              <CardContent className="p-6">
                <h3 className="font-bold mb-4">Community Rules</h3>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex gap-2">
                    <span className="text-primary font-bold">01.</span>
                    Constructive criticism only.
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary font-bold">02.</span>
                    Verify claims with citations.
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary font-bold">03.</span>
                    Respect treasury allocations.
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}