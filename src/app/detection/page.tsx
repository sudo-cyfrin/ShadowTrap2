
"use client";

import React, { useState } from 'react';
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { ThreatFeed } from "@/components/dashboard/threat-feed";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ShieldAlert, Filter, Search, Download, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFirestore } from '@/firebase';
import { collection, addDoc } from 'firebase/firestore';

export default function DetectionPage() {
  const db = useFirestore();
  const [searchTerm, setSearchTerm] = useState('');

  const simulateAlert = async () => {
    if (!db) return;
    const alertsRef = collection(db, 'alerts');
    addDoc(alertsRef, {
      timestamp: new Date().toISOString(),
      src_ip: `192.168.200.${Math.floor(Math.random() * 50) + 10}`,
      dest_ip: "8.8.8.8",
      event_type: "alert",
      severity: ["Critical", "High", "Medium"][Math.floor(Math.random() * 3)],
      signature: "SURICATA Simulated Attack Pattern Detected",
      status: "Logged"
    });
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8 space-y-8 max-w-[1600px] mx-auto w-full">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-headline font-bold tracking-tight">Detection Engine</h1>
              <p className="text-muted-foreground">Real-time Suricata IDS/IPS analysis and alert stream.</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={simulateAlert} className="gap-2 border-primary/20 hover:bg-primary/5 text-primary">
                <Play className="w-4 h-4" /> Simulate Alert
              </Button>
              <Button variant="outline" className="gap-2">
                <Download className="w-4 h-4" /> Export Logs
              </Button>
              <Button className="bg-primary hover:bg-primary/80 text-white">
                Update Ruleset
              </Button>
            </div>
          </div>

          <Card className="glass-panel border-white/5">
            <CardHeader className="border-b border-white/5 bg-white/[0.02] flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-headline flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-primary" /> Active Alerts
              </CardTitle>
              <div className="flex items-center gap-4">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="Filter by IP, signature..." 
                    className="pl-9 h-9 bg-white/5 border-white/5" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button variant="ghost" size="sm" className="gap-2">
                  <Filter className="w-4 h-4" /> Filters
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <ThreatFeed searchTerm={searchTerm} />
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
