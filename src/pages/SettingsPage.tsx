import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { UserProfile } from '@shared/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Shield, User, Bell, Wallet, Key, Award, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
export function SettingsPage() {
  const queryClient = useQueryClient();
  const auth = JSON.parse(localStorage.getItem('civitas_auth') || '{}');
  const { data: profile } = useQuery({
    queryKey: ['me'],
    queryFn: () => api<UserProfile>('/api/users/me'),
  });
  const updateProfileMutation = useMutation({
    mutationFn: (data: Partial<UserProfile>) => api('/api/users/me', {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    onSuccess: () => {
      toast.success('Profile updated successfully');
      queryClient.invalidateQueries({ queryKey: ['me'] });
    },
    onError: (err: any) => toast.error(err.message || 'Update failed')
  });
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12">
        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">Manage your civic identity and system preferences.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Settings */}
          <div className="lg:col-span-8 space-y-8">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5 text-primary" />
                  <CardTitle>Profile Information</CardTitle>
                </div>
                <CardDescription>Update how you appear to other citizens.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Display Name</Label>
                    <Input id="name" defaultValue={profile?.name} placeholder="Your name" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" defaultValue={profile?.email} readOnly className="bg-muted" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea id="bio" placeholder="Tell the network about yourself..." className="min-h-[100px]" defaultValue={profile?.bio} />
                </div>
                <Button 
                  onClick={() => toast.info("Profile updates are currently restricted to display-only.")}
                  className="rounded-full px-8"
                >
                  Save Changes
                </Button>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary" />
                  <CardTitle>Wallet & Security</CardTitle>
                </div>
                <CardDescription>Secure your economic assets and access identifiers.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Public Citizen ID</Label>
                  <div className="flex gap-2">
                    <Input readOnly value={profile?.id} className="font-mono text-xs bg-muted" />
                    <Button variant="outline" size="sm" onClick={() => {
                      navigator.clipboard.writeText(profile?.id || '');
                      toast.success("ID copied to clipboard");
                    }}>Copy</Button>
                  </div>
                  <p className="text-[10px] text-muted-foreground">This is your public identifier for transfers and mentions.</p>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Export Private Key</p>
                    <p className="text-xs text-muted-foreground">Secure your account for use in external Civitas clients.</p>
                  </div>
                  <Button variant="outline" size="sm" disabled className="gap-2">
                    <Key className="w-4 h-4" /> Export
                  </Button>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-primary" />
                  <CardTitle>Notifications</CardTitle>
                </div>
                <CardDescription>Control how you receive network updates.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="notify-tips">Economic Tips</Label>
                  <Switch id="notify-tips" defaultChecked />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <Label htmlFor="notify-gov">Governance Alerts</Label>
                  <Switch id="notify-gov" defaultChecked />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <Label htmlFor="notify-comm">Community Activity</Label>
                  <Switch id="notify-comm" />
                </div>
              </CardContent>
            </Card>
          </div>
          {/* Sidebar Info */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="bg-primary text-primary-foreground">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  Civic Standing
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-3xl font-bold">{profile?.reputation || 0} REP</div>
                  <p className="text-xs opacity-80 mt-1">Tier: Registered Citizen</p>
                </div>
                <Separator className="bg-white/20" />
                <div className="text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="opacity-70">Joined Network</span>
                    <span className="font-medium">{profile?.joinedAt ? format(profile.joinedAt, 'MMM yyyy') : '...'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="opacity-70">Governance Weight</span>
                    <span className="font-medium">{(profile?.reputation || 0) * 0.1}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 space-y-4">
                <Button variant="outline" className="w-full justify-between rounded-xl h-12" asChild>
                  <a href="#">
                    Help Center <ExternalLink className="w-4 h-4" />
                  </a>
                </Button>
                <Button variant="outline" className="w-full justify-between rounded-xl h-12 text-destructive hover:bg-destructive/5" onClick={() => {
                   localStorage.removeItem('civitas_auth');
                   window.location.href = '/';
                }}>
                  Sign Out of All Devices
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}