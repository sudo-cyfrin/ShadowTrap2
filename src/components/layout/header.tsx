
"use client";

import React from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Bell, 
  User, 
  Settings, 
  Activity, 
  Cpu, 
  Network,
  Zap
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Header() {
  return (
    <header className="h-16 border-b border-white/5 bg-background/50 backdrop-blur-md sticky top-0 z-50 flex items-center justify-between px-8">
      <div className="flex items-center gap-8 flex-1">
        <div className="relative w-full max-w-md group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Search alerts, assets, playbooks..." 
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

        <Button variant="ghost" size="icon" className="relative h-10 w-10 text-muted-foreground hover:text-white hover:bg-white/5">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full glow-primary" />
        </Button>

        <div className="flex items-center gap-3 pl-4 border-l border-white/10">
          <div className="flex flex-col items-end mr-1">
            <span className="text-sm font-bold text-white leading-none">Alex Mercer</span>
            <span className="text-[10px] text-primary uppercase font-bold tracking-widest">Senior Analyst</span>
          </div>
          <Avatar className="h-10 w-10 border-2 border-primary/20 hover:border-primary transition-colors cursor-pointer ring-2 ring-primary/5 ring-offset-background">
            <AvatarImage src="https://picsum.photos/seed/analyst/100/100" />
            <AvatarFallback>AM</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
