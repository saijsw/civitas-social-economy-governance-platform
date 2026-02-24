import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Wallet, Transaction, UserProfile } from '@shared/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  Coins, 
  ArrowUpRight, 
  ArrowDownLeft, 
  History, 
  Wallet as WalletIcon,
  TrendingUp,
  Gift,
  Award,
  Send
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { toast } from 'sonner';
export function WalletPage() {
  const queryClient = useQueryClient();
  const auth = JSON.parse(localStorage.getItem('civitas_auth') || '{}');
  const [transferTarget, setTransferTarget] = React.useState('');
  const [transferAmount, setTransferAmount] = React.useState('');
  const { data: wallet, isLoading } = useQuery({
    queryKey: ['wallet'],
    queryFn: () => api<Wallet & { history: Transaction[] }>('/api/wallet/me', {
      headers: { 'Authorization': auth.token }
    }),
    enabled: !!auth.token
  });
  const transferMutation = useMutation({
    mutationFn: (data: any) => api('/api/wallet/transfer', {
      method: 'POST',
      headers: { 'Authorization': auth.token },
      body: JSON.stringify(data)
    }),
    onSuccess: () => {
      toast.success('Transfer successful!');
      setTransferTarget('');
      setTransferAmount('');
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['me'] });
    },
    onError: (err: any) => toast.error(err.message || 'Transfer failed')
  });
  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferTarget || !transferAmount) return;
    transferMutation.mutate({
      recipientId: transferTarget,
      amount: Number(transferAmount),
      category: 'transfer',
      description: 'Peer-to-peer transfer'
    });
  };
  const chartData = React.useMemo(() => {
    if (!wallet?.history) return [];
    let currentBalance = wallet.balance;
    return [...wallet.history].reverse().map(tx => {
      const point = { date: format(tx.timestamp, 'MMM dd'), balance: currentBalance };
      currentBalance = tx.type === 'credit' ? currentBalance - tx.amount : currentBalance + tx.amount;
      return point;
    }).reverse();
  }, [wallet]);
  const getTxIcon = (category: string) => {
    switch (category) {
      case 'tip': return <Gift className="w-4 h-4 text-pink-500" />;
      case 'bonus': return <Award className="w-4 h-4 text-amber-500" />;
      case 'reward': return <TrendingUp className="w-4 h-4 text-emerald-500" />;
      default: return <Coins className="w-4 h-4 text-primary" />;
    }
  };
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12">
        <header className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Internal Economy</h1>
          <p className="text-muted-foreground">Manage your CIV credits and track your economic contributions.</p>
        </header>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Balance Hero */}
            <Card className="bg-primary text-primary-foreground overflow-hidden relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
              <CardHeader>
                <CardTitle className="text-primary-foreground/80 font-medium text-sm uppercase tracking-widest">Available Balance</CardTitle>
              </CardHeader>
              <CardContent className="pb-8">
                <div className="flex items-baseline gap-3">
                  <span className="text-6xl font-bold tracking-tighter">{wallet?.balance || 0}</span>
                  <span className="text-2xl font-medium opacity-80">CIV</span>
                </div>
                <div className="mt-8 flex gap-4">
                  <Badge variant="secondary" className="bg-white/20 text-white hover:bg-white/30 border-none px-3 py-1">
                    <TrendingUp className="w-3 h-3 mr-1" /> +12% this month
                  </Badge>
                </div>
              </CardContent>
            </Card>
            {/* Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Balance Analytics</CardTitle>
                <CardDescription>Visualizing your credit flow over the last 30 days.</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', borderRadius: '12px' }}
                      itemStyle={{ color: 'hsl(var(--primary))' }}
                    />
                    <Area type="monotone" dataKey="balance" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorBalance)" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            {/* History List */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Transaction History</CardTitle>
                  <CardDescription>A detailed log of all value transfers.</CardDescription>
                </div>
                <Button variant="outline" size="sm" className="rounded-full">
                  <History className="w-4 h-4 mr-2" /> Export CSV
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  {wallet?.history.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-4 hover:bg-muted/50 rounded-xl transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                          {getTxIcon(tx.category)}
                        </div>
                        <div>
                          <p className="font-bold text-sm capitalize">{tx.category}: {tx.description}</p>
                          <p className="text-xs text-muted-foreground">{format(tx.timestamp, 'MMM dd, HH:mm')}</p>
                        </div>
                      </div>
                      <div className={`font-bold ${tx.type === 'credit' ? 'text-emerald-500' : 'text-foreground'}`}>
                        {tx.type === 'credit' ? '+' : '-'}{tx.amount}
                      </div>
                    </div>
                  ))}
                  {wallet?.history.length === 0 && (
                    <div className="text-center py-10 text-muted-foreground">No transactions yet.</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="space-y-8">
            {/* Quick Transfer */}
            <Card className="border-primary/20 bg-primary/[0.02]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Send className="w-5 h-5 text-primary" />
                  Quick Transfer
                </CardTitle>
                <CardDescription>Send CIV credits instantly to another citizen.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleTransfer} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="target">Recipient User ID</Label>
                    <Input 
                      id="target" 
                      placeholder="e.g. u1" 
                      className="rounded-xl"
                      value={transferTarget}
                      onChange={(e) => setTransferTarget(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount (CIV)</Label>
                    <Input 
                      id="amount" 
                      type="number" 
                      placeholder="0" 
                      className="rounded-xl"
                      value={transferAmount}
                      onChange={(e) => setTransferAmount(e.target.value)}
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full rounded-xl" 
                    disabled={transferMutation.isPending}
                  >
                    {transferMutation.isPending ? 'Processing...' : 'Send Credits'}
                  </Button>
                </form>
              </CardContent>
            </Card>
            {/* Economic Impact Widget */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-bold">Economic Impact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Tipped Others</span>
                  <span className="font-bold">250 CIV</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Community Funding</span>
                  <span className="font-bold">1,200 CIV</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Total Earned</span>
                  <span className="font-bold text-emerald-500">3,450 CIV</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}