import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { Image as ImageIcon, Link as LinkIcon, Smile, Send } from 'lucide-react';
interface CreatePostProps {
  communityId?: string;
  placeholder?: string;
}
export function CreatePost({ communityId, placeholder = "What's happening in your network?" }: CreatePostProps) {
  const [content, setContent] = useState('');
  const queryClient = useQueryClient();
  const auth = JSON.parse(localStorage.getItem('civitas_auth') || '{}');
  const mutation = useMutation({
    mutationFn: (newPost: { content: string; communityId?: string }) => 
      api('/api/posts', {
        method: 'POST',
        headers: { 'Authorization': auth.token },
        body: JSON.stringify(newPost)
      }),
    onSuccess: () => {
      setContent('');
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['me'] });
      toast.success('Post published! +1 Reputation');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to publish post');
    }
  });
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    mutation.mutate({ content, communityId });
  };
  return (
    <Card className="border-primary/10 shadow-soft">
      <CardContent className="p-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-4">
            <Avatar className="h-10 w-10">
              <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${auth.user?.name || 'Felix'}`} />
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={placeholder}
                className="min-h-[100px] border-none focus-visible:ring-0 resize-none bg-transparent p-0 text-base"
              />
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-border/40">
            <div className="flex items-center gap-1">
              <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground rounded-full hover:text-primary">
                <ImageIcon className="h-5 w-5" />
              </Button>
              <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground rounded-full hover:text-primary">
                <LinkIcon className="h-5 w-5" />
              </Button>
              <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground rounded-full hover:text-primary">
                <Smile className="h-5 w-5" />
              </Button>
            </div>
            <Button 
              type="submit" 
              disabled={!content.trim() || mutation.isPending}
              className="rounded-full px-6 gap-2"
            >
              {mutation.isPending ? 'Publishing...' : (
                <>
                  Post <Send className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}