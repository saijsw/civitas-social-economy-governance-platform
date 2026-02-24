import React, { useState, useMemo } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { Heart, MessageSquare, Share2, Award, MoreHorizontal, Coins } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Post, UserProfile } from '@shared/types';
import { cn } from '@/lib/utils';
import { TipDialog } from '@/components/wallet/TipDialog';
import { api } from '@/lib/api-client';
interface PostCardProps {
  post: Post;
  className?: string;
}
export function PostCard({ post, className }: PostCardProps) {
  const [tipOpen, setTipOpen] = useState(false);
  const queryClient = useQueryClient();
  const auth = JSON.parse(localStorage.getItem('civitas_auth') || '{}');
  const isLiked = useMemo(() => {
    const user = auth.user as UserProfile;
    return user?.likedPosts?.includes(post.id) ?? false;
  }, [auth.user, post.id]);
  const likeMutation = useMutation({
    mutationFn: () => api<{ liked: boolean; likes: number }>(`/api/posts/${post.id}/like`, { method: 'POST' }),
    onSuccess: (data) => {
      // Invalidate both posts and user profile to sync liked state
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['me'] });
      // Update local storage auth user state for immediate UI feedback consistency
      const currentAuth = JSON.parse(localStorage.getItem('civitas_auth') || '{}');
      if (currentAuth.user) {
        const likedPosts = currentAuth.user.likedPosts || [];
        currentAuth.user.likedPosts = data.liked 
          ? [...likedPosts, post.id]
          : likedPosts.filter((id: string) => id !== post.id);
        localStorage.setItem('civitas_auth', JSON.stringify(currentAuth));
      }
    }
  });
  return (
    <Card className={cn("overflow-hidden hover:border-primary/30 transition-all duration-300", className)}>
      <CardHeader className="p-4 flex flex-row items-start justify-between space-y-0">
        <div className="flex gap-3">
          <Avatar className="h-10 w-10 border border-border/50 ring-2 ring-background ring-offset-2 ring-offset-primary/20">
            <AvatarImage src={post.authorAvatar} />
            <AvatarFallback>{post.authorName[0]}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm hover:underline cursor-pointer">{post.authorName}</span>
              {post.communityName && (
                <>
                  <span className="text-muted-foreground text-xs">in</span>
                  <Badge variant="secondary" className="text-[10px] h-4 px-1.5 font-semibold bg-primary/5 text-primary border-none">
                    {post.communityName}
                  </Badge>
                </>
              )}
            </div>
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(post.timestamp)} ago
            </span>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-0">
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{post.content}</p>
      </CardContent>
      <CardFooter className="px-4 py-3 border-t border-border/40 bg-muted/5 flex items-center justify-between">
        <div className="flex items-center gap-1 sm:gap-4">
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "h-8 gap-1.5 transition-all hover:scale-105",
              isLiked ? "text-red-500 hover:bg-red-50" : "text-muted-foreground hover:text-red-500 hover:bg-red-50"
            )}
            onClick={() => likeMutation.mutate()}
            disabled={likeMutation.isPending}
          >
            <Heart className={cn("h-4 w-4", isLiked && "fill-current")} />
            <span className="text-xs font-medium">{post.likes}</span>
          </Button>
          <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-muted-foreground hover:text-primary hover:bg-primary/5">
            <MessageSquare className="h-4 w-4" />
            <span className="text-xs font-medium">{post.commentsCount}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 gap-1.5 text-muted-foreground hover:text-emerald-500 hover:bg-emerald-50"
            onClick={() => setTipOpen(true)}
          >
            <Coins className="h-4 w-4" />
            <span className="text-xs font-medium">Tip</span>
          </Button>
        </div>
        <div className="flex items-center gap-2">
          {post.reputationEarned > 0 && (
            <div className="flex items-center gap-1 text-[10px] font-bold text-primary">
              <Award className="h-3 w-3" />
              +{post.reputationEarned} REP
            </div>
          )}
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </CardFooter>
      <TipDialog
        post={post}
        open={tipOpen}
        onOpenChange={setTipOpen}
      />
    </Card>
  );
}