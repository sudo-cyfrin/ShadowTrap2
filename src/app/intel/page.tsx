
"use client";

import React from 'react';
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Globe, ShieldAlert } from "lucide-react";

export default function IntelPage() {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8 space-y-8 max-w-[1600px] mx-auto w-full">
          <div>
            <h1 className="text-3xl font-headline font-bold tracking-tight">Threat Intelligence</h1>
            <p className="text-muted-foreground">Aggregated feeds from MISP, AlienVault, and ShadowTrap labs.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="glass-panel border-white/5">
              <CardHeader>
                <CardTitle className="text-lg font-headline flex items-center gap-2">
                  <Globe className="w-5 h-5 text-primary" /> Global Botnet Trends
                </CardTitle>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center text-muted-foreground italic">
                Threat map visualization loading...
              </CardContent>
            </Card>
            <Card className="glass-panel border-white/5">
              <CardHeader>
                <CardTitle className="text-lg font-headline flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-destructive" /> Emerging IOCs
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[1,2,3].map(i => (
                  <div key={i} className="p-3 rounded-lg bg-white/5 border border-white/5">
                    <p className="text-xs font-bold font-mono">HASH_{i}452...98f</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">Classification: Ransomware Variant</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
