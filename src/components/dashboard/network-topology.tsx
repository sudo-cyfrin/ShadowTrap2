
"use client";

import React from 'react';
import { Network, Server, Laptop, ShieldAlert, Cpu, Smartphone } from "lucide-react";
import { useCollection, useFirestore } from '@/firebase';
import { collection } from 'firebase/firestore';

export function NetworkTopology() {
  const db = useFirestore();
  const devicesQuery = React.useMemo(() => {
    if (!db) return null;
    return collection(db, 'devices');
  }, [db]);

  const { data: devices } = useCollection(devicesQuery);

  const getDeviceIcon = (hostname: string) => {
    if (hostname?.toLowerCase().includes('srv')) return <Server className="w-5 h-5 text-muted-foreground" />;
    if (hostname?.toLowerCase().includes('phone')) return <Smartphone className="w-5 h-5 text-muted-foreground" />;
    return <Laptop className="w-5 h-5 text-muted-foreground" />;
  };

  return (
    <div className="relative w-full h-[400px] bg-black/40 rounded-xl overflow-hidden border border-white/5 flex items-center justify-center group">
      {/* Topology Lines Overlay - Simple dynamic layout */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
        {devices?.map((_, idx) => {
          const angle = (idx / (devices.length || 1)) * 2 * Math.PI;
          const x = 50 + 35 * Math.cos(angle);
          const y = 50 + 35 * Math.sin(angle);
          return (
            <line 
              key={idx}
              x1="50%" y1="50%" 
              x2={`${x}%`} y2={`${y}%`} 
              stroke="currentColor" strokeWidth="1" 
              className="text-primary" 
            />
          );
        })}
      </svg>

      {/* Core Node: Neo AP */}
      <div className="relative z-10 flex flex-col items-center gap-2 group-hover:scale-110 transition-transform duration-500">
        <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center glow-primary border border-primary/40 relative">
          <Cpu className="text-primary w-8 h-8 animate-pulse" />
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-background shadow-[0_0_8px_#10b981]" />
        </div>
        <span className="text-[10px] font-bold text-primary uppercase tracking-[0.3em]">NEO-AP</span>
      </div>

      {/* Dynamic Satellite Nodes */}
      {devices?.map((device, idx) => {
        const angle = (idx / (devices.length || 1)) * 2 * Math.PI;
        const radius = 35; // % from center
        const x = 50 + radius * Math.cos(angle);
        const y = 50 + radius * Math.sin(angle);

        return (
          <div 
            key={device.id}
            className="absolute flex flex-col items-center gap-1 transition-all duration-700"
            style={{ 
              left: `${x}%`, 
              top: `${y}%`,
              transform: 'translate(-50%, -50%)'
            }}
          >
            <div className={`w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center border transition-colors ${
              device.status === 'suspicious' ? 'border-destructive/40 bg-destructive/10 animate-pulse' : 'border-white/10 hover:border-primary'
            }`}>
              {device.status === 'suspicious' ? (
                <ShieldAlert className="w-5 h-5 text-destructive" />
              ) : (
                getDeviceIcon(device.hostname)
              )}
            </div>
            <div className="flex flex-col items-center">
              <span className={`text-[8px] uppercase font-bold ${device.status === 'suspicious' ? 'text-destructive' : 'text-muted-foreground'}`}>
                {device.hostname || 'Unknown'}
              </span>
              <span className="text-[7px] font-mono text-muted-foreground/60">{device.ip}</span>
            </div>
          </div>
        );
      })}

      <div className="absolute top-4 left-4 flex gap-2">
        <div className="px-2 py-0.5 rounded-full border text-[8px] font-bold uppercase tracking-widest bg-black/60 text-primary border-primary/20 backdrop-blur-md">
          LIVE TOPOLOGY
        </div>
        <div className="px-2 py-0.5 rounded-full border text-[8px] font-bold uppercase tracking-widest bg-black/60 text-emerald-500 border-emerald-500/20 backdrop-blur-md">
          {devices?.length || 0} DEVICES
        </div>
      </div>
    </div>
  );
}
