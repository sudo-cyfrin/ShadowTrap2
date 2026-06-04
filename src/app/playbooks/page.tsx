
"use client";

import React from 'react';
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Zap, ShieldCheck, Lock, RefreshCw, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const PLAYBOOKS = [
  { id: 1, name: 'Malware Host Isolation', category: 'Containment', icon: Lock, color: 'text-destructive' },
  { id: 2, name: 'Brute Force Auto-Block', category: 'Prevention', icon: ShieldCheck, color: 'text-emerald-500' },
  { id: 3, name: 'Lateral Movement Investigation', category: 'Analysis', icon: Zap, color: 'text-primary' },
  { id: 4, name: 'Suricata Rule Auto-Update', category: 'Maintenance', icon: RefreshCw, color: 'text-accent' },
];

export default function PlaybooksPage() {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8 space-y-8 max-w-[1600px] mx-auto w-full">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-headline font-bold tracking-tight">Active Playbooks</h1>
              <p className="text-muted-foreground">Automated response strategies and orchestration workflows.</p>
            </div>
            <Button className="bg-accent hover:bg-accent/80 text-white font-headline">
              CREATE NEW PLAYBOOK
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PLAYBOOKS.map((pb) => (
              <Card key={pb.id} className="glass-panel border-white/5 hover:border-primary/40 transition-all cursor-pointer group">
                <CardContent className="pt-6">
                  <div className={`p-3 rounded-xl bg-white/5 w-fit mb-4 ${pb.color}`}>
                    <pb.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-headline font-bold text-lg mb-1">{pb.name}</h3>
                  <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">{pb.category}</p>
                  <div className="mt-6 flex items-center justify-between text-xs text-muted-foreground group-hover:text-primary transition-colors font-bold uppercase tracking-tighter">
                    <span>Manage Workflow</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
