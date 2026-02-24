import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import type { Wallet } from "@shared/types";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter
} from "@/components/ui/sidebar";
import {
  Home,
  Wallet as WalletIcon,
  Users,
  Settings,
  LogOut,
  Bell,
  Search,
  ChevronRight,
  Coins
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
const NAV_ITEMS = [
  { label: "Dashboard", icon: Home, href: "/app" },
  { label: "Feed", icon: Search, href: "/app/feed" },
  { label: "Communities", icon: Users, href: "/app/communities" },
  { label: "Wallet", icon: WalletIcon, href: "/app/wallet" },
];
export function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const auth = JSON.parse(localStorage.getItem('civitas_auth') || '{}');
  const { data: wallet } = useQuery({
    queryKey: ['wallet'],
    queryFn: () => api<Wallet>('/api/wallet/me', {
      headers: { 'Authorization': auth.token }
    }),
    enabled: !!auth.token,
    refetchInterval: 30000 // Refresh balance every 30s
  });
  const handleLogout = () => {
    localStorage.removeItem('civitas_auth');
    navigate('/');
  };
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar className="border-r border-border/50">
          <SidebarHeader className="h-16 flex items-center px-6">
            <Link to="/app" className="flex items-center gap-2 group">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl transition-transform group-hover:scale-105">
                C
              </div>
              <span className="font-display font-bold text-xl tracking-tight">Civitas</span>
            </Link>
          </SidebarHeader>
          <SidebarContent className="px-3 py-4">
            <SidebarMenu>
              {NAV_ITEMS.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={location.pathname === item.href}
                    tooltip={item.label}
                    className="h-11 transition-all hover:translate-x-1"
                  >
                    <Link to={item.href}>
                      <item.icon className="w-5 h-5 mr-3" />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="p-4 border-t border-border/50">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild className="h-11 transition-all hover:translate-x-1">
                  <Link to="/app/settings">
                    <Settings className="w-5 h-5 mr-3" />
                    <span className="font-medium">Settings</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={handleLogout} className="h-11 text-destructive hover:text-destructive hover:bg-destructive/10 transition-all hover:translate-x-1">
                  <LogOut className="w-5 h-5 mr-3" />
                  <span className="font-medium">Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="flex flex-col">
          <header className="h-16 flex items-center justify-between px-6 border-b border-border/50 sticky top-0 bg-background/80 backdrop-blur-md z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <Separator orientation="vertical" className="h-4" />
              <nav className="hidden md:flex items-center gap-1 text-sm text-muted-foreground font-medium">
                <span>Civitas</span>
                <ChevronRight className="w-4 h-4" />
                <span className="text-foreground capitalize">{location.pathname.split('/').pop() || 'Dashboard'}</span>
              </nav>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border-primary/20 bg-primary/5 font-bold text-primary">
                <Coins className="w-3.5 h-3.5" />
                {wallet?.balance ?? '...'} CIV
              </Badge>
              <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-background" />
              </Button>
              <Avatar className="h-9 w-9 border border-border/50 cursor-pointer hover:opacity-80 transition-opacity">
                <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${auth.user?.name || 'Felix'}`} />
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}