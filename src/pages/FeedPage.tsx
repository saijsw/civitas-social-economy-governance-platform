import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Post } from '@shared/types';
import { CreatePost } from '@/components/feed/CreatePost';
import { PostCard } from '@/components/feed/PostCard';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, Users, Award } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
export function FeedPage() {
  const { data: posts, isLoading } = useQuery({
    queryKey: ['posts'],
    queryFn: () => api<Post[]>('/api/posts')
  });
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Feed */}
          <div className="lg:col-span-2 space-y-6">
            <CreatePost />
            <div className="space-y-4">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Card key={i} className="p-4 space-y-4">
                    <div className="flex gap-3">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                    <Skeleton className="h-20 w-full" />
                  </Card>
                ))
              ) : posts?.length === 0 ? (
                <div className="text-center py-20 border-2 border-dashed rounded-3xl text-muted-foreground">
                  <p>The feed is quiet. Start the conversation!</p>
                </div>
              ) : (
                posts?.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))
              )}
            </div>
          </div>
          {/* Widgets Sidebar */}
          <div className="hidden lg:block space-y-6">
            <Card className="rounded-3xl border-primary/5 bg-primary/[0.01]">
              <CardHeader>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  Trending Topics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {['#TechSovereignty', '#GovernanceDraft', '#GreenEconomics'].map((tag) => (
                  <div key={tag} className="flex flex-col">
                    <span className="text-sm font-bold hover:text-primary cursor-pointer transition-colors">{tag}</span>
                    <span className="text-xs text-muted-foreground">42 citizens discussing</span>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card className="rounded-3xl border-primary/5 bg-primary/[0.01]">
              <CardHeader>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Award className="h-4 w-4 text-amber-500" />
                  Top Citizens
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { name: "Felix", rep: 450 },
                  { name: "Satoshi", rep: 320 },
                  { name: "Ada", rep: 290 }
                ].map((user, i) => (
                  <div key={user.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-muted-foreground">{i + 1}</span>
                      <span className="text-sm font-medium">{user.name}</span>
                    </div>
                    <span className="text-xs font-bold text-primary">{user.rep} REP</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}