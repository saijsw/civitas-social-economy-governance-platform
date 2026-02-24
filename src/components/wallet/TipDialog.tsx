import React, { useState } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Wallet, Post } from '@shared/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Coins, Heart, Sparkles, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
interface TipDialogProps {
  post: Post;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
const PRESET_AMOUNTS = [5, 10, 20, 50];
export function TipDialog({ post, open, onOpenChange }: TipDialogProps) {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const queryClient = useQueryClient();
  const auth = JSON.parse(localStorage.getItem('civitas_auth') || '{}');
  const { data: wallet } = useQuery({
    queryKey: ['wallet'],
    queryFn: () => api<Wallet>('/api/wallet/me', {
      headers: { 'Authorization': auth.token }
    }),
    enabled: !!auth.token && open
  });
  const tipMutation = useMutation({
    mutationFn: (amount: number) => api('/api/wallet/transfer', {
      method: 'POST',
      headers: { 'Authorization': auth.token },
      body: JSON.stringify({
        recipientId: post.authorId,
        amount,
        category: 'tip',
        description: `Tipped post by ${post.authorName}`,
        relatedEntityId: post.id
      })
    }),
    onSuccess: () => {
      setIsSuccess(true);
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['me'] });
      setTimeout(() => {
        onOpenChange(false);
        setIsSuccess(false);
        setSelectedAmount(null);
      }, 2000);
    },
    onError: (err: any) => toast.error(err.message || 'Tip failed')
  });
  const handleTip = () => {
    if (selectedAmount === null) return;
    if (wallet && wallet.balance < selectedAmount) {
      toast.error('Insufficient balance');
      return;
    }
    tipMutation.mutate(selectedAmount);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-[2rem]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            {isSuccess ? 'Tip Sent!' : 'Support Author'}
          </DialogTitle>
          <DialogDescription>
            {isSuccess 
              ? `You've sent ${selectedAmount} CIV to ${post.authorName}. Your reputation has increased!`
              : `Send some CIV credits to ${post.authorName} for their contribution.`
            }
          </DialogDescription>
        </DialogHeader>
        {isSuccess ? (
          <div className="flex flex-col items-center justify-center py-10 space-y-4 animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-600" />
            </div>
            <div className="flex items-center gap-2 text-primary font-bold">
              <Sparkles className="w-5 h-5" />
              +2 REP EARNED
            </div>
          </div>
        ) : (
          <>
            <div className="py-6 flex flex-col items-center gap-6">
              <div className="flex gap-3">
                {PRESET_AMOUNTS.map((amount) => (
                  <Button
                    key={amount}
                    variant={selectedAmount === amount ? "default" : "outline"}
                    className="h-12 w-12 rounded-2xl font-bold transition-all"
                    onClick={() => setSelectedAmount(amount)}
                  >
                    {amount}
                  </Button>
                ))}
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Your Balance</span>
                <Badge variant="secondary" className="px-4 py-1.5 rounded-full text-sm font-bold bg-primary/5 text-primary border-none">
                  <Coins className="w-4 h-4 mr-1.5" />
                  {wallet?.balance ?? '...'} CIV
                </Badge>
              </div>
            </div>
            <DialogFooter className="sm:justify-center">
              <Button 
                className="w-full h-12 rounded-full font-bold shadow-primary text-lg"
                disabled={selectedAmount === null || tipMutation.isPending}
                onClick={handleTip}
              >
                {tipMutation.isPending ? 'Processing...' : `Confirm ${selectedAmount ?? ''} CIV Tip`}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}