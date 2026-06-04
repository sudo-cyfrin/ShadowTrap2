
"use client";

import React from 'react';
import { Network, Server, Laptop, ShieldAlert, Cpu } from "lucide-react";

export function NetworkTopology() {
  return (
    <div className="relative w-full h-[300px] bg-black/40 rounded-xl overflow-hidden border border-white/5 flex items-center justify-center group">
      {/* Topology Lines Overlay */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
        <line x1="50%" y1="50%" x2="20%" y2="20%" stroke="currentColor" strokeWidth="1" className="text-primary" />
        <line x1="50%" y1="50%" x2="80%" y2="20%" stroke="currentColor" strokeWidth="1" className="text-primary" />
        <line x1="50%" y1="50%" x2="15%" y2="70%" stroke="currentColor" strokeWidth="1" className="text-primary" />
        <line x1="50%" y1="50%" x2="85%" y2="75%" stroke="currentColor" strokeWidth="1" className="text-primary" />
      </svg>

      {/* Core Node */}
      <div className="relative z-10 flex flex-col items-center gap-2 group-hover:scale-110 transition-transform duration-500">
        <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center glow-primary border border-primary/40 relative">
          <Cpu className="text-primary w-8 h-8 animate-pulse" />
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-background" />
        </div>
        <span className="text-[10px] font-bold text-primary uppercase tracking-[0.3em]">Core Gate</span>
      </div>

      {/* Satellite Nodes */}
      <div className="absolute top-[20%] left-[20%] flex flex-col items-center gap-1">
        <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center border border-white/10 hover:border-primary transition-colors">
          <Server className="w-5 h-5 text-muted-foreground" />
        </div>
        <span className="text-[8px] text-muted-foreground uppercase font-bold">SRV-DC-01</span>
      </div>

      <div className="absolute top-[20%] right-[20%] flex flex-col items-center gap-1">
        <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center border border-destructive/40 bg-destructive/10">
          <ShieldAlert className="w-5 h-5 text-destructive animate-bounce" />
        </div>
        <span className="text-[8px] text-destructive uppercase font-bold">ENDPOINT-72</span>
      </div>

      <div className="absolute bottom-[25%] left-[15%] flex flex-col items-center gap-1">
        <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center border border-white/10 hover:border-primary transition-colors">
          <Laptop className="w-5 h-5 text-muted-foreground" />
        </div>
        <span className="text-[8px] text-muted-foreground uppercase font-bold">HR-VDI-2</span>
      </div>

      <div className="absolute bottom-[20%] right-[15%] flex flex-col items-center gap-1">
        <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center border border-white/10 hover:border-primary transition-colors">
          <Network className="w-5 h-5 text-muted-foreground" />
        </div>
        <span className="text-[8px] text-muted-foreground uppercase font-bold">DMZ-GATE</span>
      </div>

      <div className="absolute top-4 left-4">
        <Badge className="bg-black/60 text-[8px] text-primary border-primary/20 backdrop-blur-md">LIVE TOPOLOGY</Badge>
      </div>
    </div>
  );
}

function Badge({ children, className }: { children: React.ReactNode, className?: string }) {
  return (
    <div className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-widest ${className}`}>
      {children}
    </div>
  );
}
