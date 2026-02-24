import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { UserProfile, Wallet } from '@shared/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  ShieldCheck, 
  Coins, 
  ArrowUpRight, 
  ArrowDownLeft,
  Activity,
  Award
} from 'lucide-react';
import { Button } from '@/components/ui/button';
export function DashboardPage() {
  const auth = JSON.parse(localStorage.getItem('civitas_auth') || '{}');
  const { data: profile } = useQuery({
    queryKey: ['me'],
    queryFn: () => api<UserProfile>('/api/users/me', {
      headers: { 'Authorization': auth.token }
    }),
    enabled: !!auth.token
  });
  const { data: wallet } = useQuery({
    queryKey: ['wallet'],
    queryFn: () => api<Wallet>('/api/wallet/me', {
      headers: { 'Authorization': auth.token }
    }),
    enabled: !!auth.token
  });
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12">
        <header className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back, {profile?.name || 'Citizen'}</h1>
          <p className="text-muted-foreground">Here's what's happening in your network today.</p>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {/* Reputation Card */}
          <Card className="overflow-hidden border-primary/20 bg-primary/[0.02]">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Reputation</CardTitle>
                <ShieldCheck className="w-5 h-5 text-primary" />
              </div>
              <div className="flex items-baseline gap-2 pt-2">
                <span className="text-4xl font-bold">{profile?.reputation || 0}</span>
                <Badge variant="secondary" className="bg-primary/10 text-primary border-none text-[10px]">TIER 1</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Next Tier: 50 REP</span>
                  <span className="font-medium">{(profile?.reputation || 0) / 50 * 100}%</span>
                </div>
                <Progress value={(profile?.reputation || 0) / 50 * 100} className="h-1.5" />
              </div>
            </CardContent>
          </Card>
          {/* Wallet Balance Card */}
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
                <Button size="sm" className="flex-1 gap-2 rounded-full h-9">
                  <ArrowUpRight className="w-4 h-4" /> Transfer
                </Button>
                <Button variant="outline" size="sm" className="flex-1 gap-2 rounded-full h-9">
                  History
                </Button>
              </div>
            </CardContent>
          </Card>
          {/* Activity Status Card */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Network Status</CardTitle>
                <Activity className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="flex items-baseline gap-2 pt-2">
                <span className="text-4xl font-bold">Active</span>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mt-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                You're in the top 20% of contributors this week.
              </p>
            </CardContent>
          </Card>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Recent Activity
            </h2>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="group hover:border-primary/30 transition-colors">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                        <Award className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-bold">Governance Reward</h4>
                          <span className="text-xs text-muted-foreground">2h ago</span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          You received +5 Reputation for voting on Proposal #218: Community Treasury Allocation.
                        </p>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-[10px] h-5">Governance</Badge>
                          <span className="text-[10px] text-primary font-bold">+5 REP</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              <Button variant="ghost" className="w-full text-muted-foreground hover:text-primary">View all activity</Button>
            </div>
          </div>
          <div className="space-y-6">
            <h2 className="text-xl font-bold">Featured Communities</h2>
            <div className="space-y-4">
              {[
                { name: "Urban Planning", members: "2.4k", active: true },
                { name: "Tech Sovereignty", members: "1.8k", active: false },
                { name: "Green Energy", members: "950", active: true }
              ].map((c, i) => (
                <Card key={i} className="hover:bg-accent/50 transition-colors cursor-pointer">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center font-bold text-primary">
                        {c.name[0]}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold">{c.name}</h4>
                        <p className="text-xs text-muted-foreground">{c.members} citizens</p>
                      </div>
                    </div>
                    {c.active && <div className="w-2 h-2 rounded-full bg-emerald-500" />}
                  </CardContent>
                </Card>
              ))}
              <Button className="w-full rounded-full">Discover More</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}