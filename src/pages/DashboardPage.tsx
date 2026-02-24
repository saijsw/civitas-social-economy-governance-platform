import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { UserProfile, Wallet, Transaction } from '@shared/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  ShieldCheck,
  Coins,
  ArrowUpRight,
  Activity,
  Award,
  Bell,
  MessageSquare,
  Gift,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
export function DashboardPage() {
  const auth = JSON.parse(localStorage.getItem('civitas_auth') || '{}');
  const { data: profile } = useQuery({
    queryKey: ['me'],
    queryFn: () => api<UserProfile>('/api/users/me'),
    enabled: !!auth.token
  });
  const { data: wallet } = useQuery({
    queryKey: ['wallet'],
    queryFn: () => api<Wallet & { history: Transaction[] }>('/api/wallet/me'),
    enabled: !!auth.token
  });
  const reputation = profile?.reputation || 0;
  const isHighRep = reputation >= 50;
  const repBreakdown = {
    social: Math.floor(reputation * 0.4),
    governance: Math.floor(reputation * 0.35),
    economic: Math.floor(reputation * 0.25)
  };
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12">
        <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back, {profile?.name || 'Citizen'}</h1>
            <p className="text-muted-foreground">Your social and economic standing is growing.</p>
          </div>
          <Button asChild className="rounded-full gap-2 px-6">
            <Link to="/app/feed">
              <MessageSquare className="w-4 h-4" /> Start Discussion
            </Link>
          </Button>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <Card className={cn(
            "overflow-hidden relative transition-all duration-500",
            isHighRep ? "border-primary/40 bg-primary/[0.04] shadow-glow" : "border-primary/20 bg-primary/[0.02]"
          )}>
            {isHighRep && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute top-2 right-2"
              >
                <Sparkles className="w-4 h-4 text-primary animate-pulse" />
              </motion.div>
            )}
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Reputation</CardTitle>
                <ShieldCheck className="w-5 h-5 text-primary" />
              </div>
              <div className="flex items-baseline gap-2 pt-2">
                <span className="text-4xl font-bold">{reputation}</span>
                <Badge variant="secondary" className="bg-primary/10 text-primary border-none text-[10px] tracking-widest font-bold">
                  {reputation > 100 ? 'ELITE' : 'CITIZEN'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Next Tier: 100 REP</span>
                  <span className="font-medium">{Math.min(100, reputation)}%</span>
                </div>
                <Progress value={Math.min(100, reputation)} className="h-1.5" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Wallet Balance</CardTitle>
                <Coins className="w-5 h-5 text-amber-500" />
              </div>
              <div className="flex items-baseline gap-2 pt-2">
                <span className="text-4xl font-bold">{wallet?.balance || 0}</span>
                <span className="text-sm font-medium text-muted-foreground">{wallet?.currency || 'CIV'}</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 mt-4">
                <Button asChild size="sm" className="flex-1 gap-2 rounded-full h-9">
                  <Link to="/app/wallet">
                    <ArrowUpRight className="w-4 h-4" /> Economic Hub
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Network Rank</CardTitle>
                <Activity className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="flex items-baseline gap-2 pt-2">
                <span className="text-4xl font-bold">Top {reputation > 50 ? '5%' : '15%'}</span>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mt-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                +2% increase in influence this week.
              </p>
            </CardContent>
          </Card>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h2 className="text-xl font-bold flex items-center gap-2 mb-6">
                <Award className="w-5 h-5 text-primary" />
                Reputation Breakdown
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="bg-muted/30 border-none">
                  <CardContent className="pt-6">
                    <div className="text-xs text-muted-foreground uppercase mb-1">Social</div>
                    <div className="text-2xl font-bold">{repBreakdown.social} REP</div>
                    <div className="text-[10px] mt-2 opacity-70">From posts & likes</div>
                  </CardContent>
                </Card>
                <Card className="bg-muted/30 border-none">
                  <CardContent className="pt-6">
                    <div className="text-xs text-muted-foreground uppercase mb-1">Governance</div>
                    <div className="text-2xl font-bold">{repBreakdown.governance} REP</div>
                    <div className="text-[10px] mt-2 opacity-70">From voting on proposals</div>
                  </CardContent>
                </Card>
                <Card className="bg-muted/30 border-none">
                  <CardContent className="pt-6">
                    <div className="text-xs text-muted-foreground uppercase mb-1">Economic</div>
                    <div className="text-2xl font-bold">{repBreakdown.economic} REP</div>
                    <div className="text-[10px] mt-2 opacity-70">From tipping & treasury</div>
                  </CardContent>
                </Card>
              </div>
            </section>
            <section>
              <h2 className="text-xl font-bold flex items-center gap-2 mb-6 pt-4">
                <Activity className="w-5 h-5 text-primary" />
                Recent Economic Activity
              </h2>
              <div className="space-y-4">
                {wallet?.history.slice(0, 5).map((tx) => (
                  <Card key={tx.id} className="group hover:border-primary/30 transition-colors">
                    <CardContent className="p-6">
                      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                          {tx.category === 'tip' ? <Gift className="w-5 h-5 text-pink-500" /> : <Award className="w-5 h-5 text-amber-500" />}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-bold">{tx.category === 'tip' ? 'Community Tipping' : 'Reputation Reward'}</h4>
                            <span className="text-[10px] text-muted-foreground">Recent</span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">
                            {tx.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline" className="text-[10px] h-5 capitalize">{tx.category}</Badge>
                            <span className={cn(
                              "text-[10px] font-bold",
                              tx.type === 'credit' ? 'text-emerald-500' : 'text-foreground'
                            )}>
                              {tx.type === 'credit' ? '+' : '-'}{tx.amount} CIV
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                <Button variant="ghost" asChild className="w-full text-muted-foreground hover:text-primary rounded-xl">
                  <Link to="/app/wallet">View all transactions</Link>
                </Button>
              </div>
            </section>
          </div>
          <div className="space-y-6">
            <Card className="rounded-3xl border-primary/20 bg-primary/[0.01]">
              <CardHeader>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Daily Missions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-2xl bg-background border border-border/50 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium">Give a tip</span>
                    <Badge className="bg-emerald-500/10 text-emerald-600 border-none text-[10px]">+2 REP</Badge>
                  </div>
                  <Progress value={0} className="h-1" />
                  <Button variant="outline" size="sm" className="w-full rounded-full text-xs h-8" asChild>
                    <Link to="/app/feed">Go to Feed</Link>
                  </Button>
                </div>
                <div className="p-4 rounded-2xl bg-background border border-border/50 opacity-50 grayscale cursor-not-allowed">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium">Post in 3 communities</span>
                    <Badge variant="outline" className="text-[10px]">+5 REP</Badge>
                  </div>
                  <Progress value={33} className="h-1 mt-3" />
                </div>
              </CardContent>
            </Card>
            <h2 className="text-xl font-bold flex items-center gap-2 pt-4">
              <Bell className="w-5 h-5 text-primary" />
              Civitas Alerts
            </h2>
            <div className="space-y-3">
              {[
                { title: "Governance Proposal #219", msg: "New funding request for Urban Planning community.", time: "1h ago", icon: ShieldCheck },
                { title: "Reputation Boost", msg: "You earned +2 REP for your first tip of the day!", time: "2h ago", icon: Award },
                { title: "Market Update", msg: "CIV liquidity has increased by 5% this cycle.", time: "1d ago", icon: TrendingUp }
              ].map((alert, i) => (
                <div key={i} className="flex gap-4 p-4 rounded-2xl bg-muted/20 border border-border/50">
                  <div className="mt-1">
                    <alert.icon className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold">{alert.title}</h5>
                    <p className="text-xs text-muted-foreground mt-1">{alert.msg}</p>
                    <span className="text-[10px] text-muted-foreground/60 mt-2 block">{alert.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}