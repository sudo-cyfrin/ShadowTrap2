
"use client";

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Bell, 
  Activity, 
  Network,
  Zap,
  ShieldAlert,
  Clock,
  LogOut
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useCollection, useFirestore, useAuth, useUser } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { signOut } from 'firebase/auth';

export function Header() {
  const db = useFirestore();
  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();

  const notificationQuery = useMemo(() => {
    if (!db) return null;
    return query(
      collection(db, 'alerts'),
      orderBy('timestamp', 'desc'),
      limit(20)
    );
  }, [db]);

  const { data: rawAlerts } = useCollection(notificationQuery);

  const notifications = useMemo(() => {
    if (!rawAlerts) return [];
    return rawAlerts
      .filter((a: any) => ['Critical', 'High'].includes(a.severity))
      .slice(0, 5);
  }, [rawAlerts]);

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <header className="h-16 border-b border-white/5 bg-background/50 backdrop-blur-md sticky top-0 z-50 flex items-center justify-between px-8">
      <div className="flex items-center gap-8 flex-1">
        <div className="relative w-full max-w-md group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Search assets or playbooks..." 
            className="pl-10 h-10 bg-white/5 border-white/5 focus-visible:ring-primary/40 focus-visible:border-primary/40 rounded-xl"
          />
        </div>

        <div className="hidden lg:flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-500" />
            <div className="flex flex-col">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest leading-none">EPS</span>
              <span className="text-sm font-headline font-bold">12.4k</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Network className="w-4 h-4 text-primary" />
            <div className="flex flex-col">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest leading-none">Throughput</span>
              <span className="text-sm font-headline font-bold">1.2 GB/s</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 mr-4">
          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px] px-2 py-0.5 uppercase tracking-tighter font-bold">
            <Zap className="w-3 h-3 mr-1 fill-emerald-500" /> Secure
          </Badge>
        </div>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="relative h-10 w-10 text-muted-foreground hover:text-white hover:bg-white/5">
              <Bell className="w-5 h-5" />
              {notifications && notifications.length > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full glow-primary" />
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0 glass-panel border-white/10" align="end">
            <div className="p-4 border-b border-white/5 bg-white/[0.02]">
              <h4 className="text-xs font-bold uppercase tracking-widest text-primary">Security Notifications</h4>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notifications && notifications.length > 0 ? (
                notifications.map((n: any) => (
                  <div key={n.id} className="p-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors cursor-pointer">
                    <div className="flex gap-3">
                      <div className="p-2 rounded-full bg-destructive/10 text-destructive h-fit">
                        <ShieldAlert className="w-3.5 h-3.5" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[11px] font-bold leading-tight">{n.signature}</p>
                        <div className="flex items-center gap-2 text-[9px] text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          <span>{n.timestamp ? new Date(n.timestamp).toLocaleTimeString() : 'N/A'}</span>
                          <span className="px-1 bg-destructive/20 text-destructive rounded uppercase font-bold">{n.severity}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center">
                  <p className="text-xs text-muted-foreground italic">No high-priority alerts</p>
                </div>
              )}
            </div>
          </PopoverContent>
        </Popover>

        <div className="flex items-center gap-3 pl-4 border-l border-white/10">
          <div className="flex flex-col items-end mr-1">
            <span className="text-sm font-bold text-white leading-none">{user?.displayName || 'Operator'}</span>
            <span className="text-[10px] text-primary uppercase font-bold tracking-widest">Active Node</span>
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Avatar className="h-10 w-10 border-2 border-primary/20 hover:border-primary transition-colors cursor-pointer ring-2 ring-primary/5 ring-offset-background">
                <AvatarImage src={user?.photoURL || "https://picsum.photos/seed/analyst/100/100"} />
                <AvatarFallback>{user?.displayName?.substring(0, 2) || 'OP'}</AvatarFallback>
              </Avatar>
            </PopoverTrigger>
            <PopoverContent className="w-48 glass-panel border-white/10 p-2" align="end">
              <Button 
                variant="ghost" 
                className="w-full justify-start text-xs font-bold uppercase tracking-widest text-destructive hover:bg-destructive/10 hover:text-destructive h-10 gap-2"
                onClick={handleSignOut}
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </Button>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </header>
  );
}
