
"use client";

import React, { useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Database,
  ShieldCheck,
  BrainCircuit,
  Zap,
  Eye,
  Globe,
  FileText,
  Settings,
  Terminal,
  Activity
} from "lucide-react";
import { useFirestore, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';

const NAV_ITEMS = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/' },
  { label: 'Data Ingestion', icon: Database, href: '/ingestion' },
  { label: 'Detection Engine', icon: ShieldCheck, href: '/detection' },
  { label: 'AI Analysis', icon: BrainCircuit, href: '/ai-analysis' },
  { label: 'Playbooks', icon: Zap, href: '/playbooks' },
  { label: 'Deception', icon: Eye, href: '/deception' },
  { label: 'Threat Intel', icon: Globe, href: '/intel' },
  { label: 'Reports', icon: FileText, href: '/reports' },
  { label: 'Settings', icon: Settings, href: '/settings' },
];

export function Sidebar() {
  const pathname = usePathname();
  const db = useFirestore();
  
  const systemStatusRef = useMemo(() => {
    if (!db) return null;
    return doc(db, 'system', 'status');
  }, [db]);

  const { data: systemStatus } = useDoc(systemStatusRef);

  const isOnline = systemStatus?.ap_active === true;

  return (
    <aside className="w-64 flex-shrink-0 border-r border-white/5 bg-card/30 backdrop-blur-xl h-screen flex flex-col sticky top-0">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center glow-primary border border-primary/40">
            <Terminal className="text-primary w-6 h-6" />
          </div>
          <div>
            <h1 className="font-headline text-xl font-bold tracking-tighter text-white">SHADOW<span className="text-primary">TRAP</span></h1>
            <p className="text-[10px] text-muted-foreground font-bold tracking-[0.2em] uppercase">Security Operations</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1 py-4">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative",
                isActive 
                  ? "bg-primary/10 text-primary border border-primary/20 shadow-[inset_0_0_15px_rgba(0,163,255,0.1)]" 
                  : "text-muted-foreground hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-muted-foreground group-hover:text-primary transition-colors")} />
              <span className="text-sm font-medium tracking-tight">{item.label}</span>
              {isActive && (
                <div className="absolute right-2 w-1.5 h-1.5 rounded-full bg-primary glow-primary" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5">
        <div className="glass-panel p-4 rounded-xl space-y-3">
          <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground tracking-widest uppercase">
            <span>System Status</span>
            <div className="flex items-center gap-1.5">
              <div className={cn(
                "w-2 h-2 rounded-full animate-pulse",
                isOnline ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-destructive shadow-[0_0_8px_rgba(239,68,68,0.5)]"
              )} />
              <span className={isOnline ? "text-emerald-500" : "text-destructive"}>
                {isOnline ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <div 
                className={cn("h-full transition-all duration-500", isOnline ? "bg-primary w-[65%] glow-primary" : "bg-muted w-0")} 
              />
            </div>
            <p className="text-[10px] text-muted-foreground flex justify-between">
              <span>{isOnline ? 'System Stable' : 'Awaiting Engine...'}</span>
              <span>{isOnline ? '65%' : '0%'}</span>
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
