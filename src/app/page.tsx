
"use client";

import React from 'react';
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { RiskScoreGauge } from "@/components/dashboard/risk-score-gauge";
import { ThreatFeed } from "@/components/dashboard/threat-feed";
import { AICopilotWidget } from "@/components/dashboard/ai-copilot-widget";
import { NetworkTopology } from "@/components/dashboard/network-topology";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  ShieldAlert, 
  TrendingUp, 
  Activity, 
  Zap, 
  ArrowUpRight,
  ShieldCheck,
  AlertCircle,
  Globe
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { useCollection, useFirestore } from '@/firebase';
import { collection } from 'firebase/firestore';

const TRAFFIC_DATA = [
  { name: '00:00', incoming: 4000, suspicious: 2400 },
  { name: '04:00', incoming: 3000, suspicious: 1398 },
  { name: '08:00', incoming: 2000, suspicious: 9800 },
  { name: '12:00', incoming: 2780, suspicious: 3908 },
  { name: '16:00', incoming: 1890, suspicious: 4800 },
  { name: '20:00', incoming: 2390, suspicious: 3800 },
  { name: '23:59', incoming: 3490, suspicious: 4300 },
];

export default function DashboardPage() {
  const db = useFirestore();
  const { data: alerts } = useCollection(db ? collection(db, 'alerts') : null);
  
  // Dynamic risk score based on high severity alerts
  const riskScore = React.useMemo(() => {
    if (!alerts) return 42;
    const highSeverity = alerts.filter(a => a.severity === 'Critical' || a.severity === 'High').length;
    return Math.min(100, 20 + highSeverity * 5);
  }, [alerts]);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8 space-y-8 max-w-[1600px] mx-auto w-full">
          {/* Bento Grid Header */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="glass-panel border-white/5">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Risk Exposure</span>
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>
                <RiskScoreGauge score={riskScore} />
                <div className="mt-4 flex items-center gap-2 text-xs text-emerald-500 font-bold">
                  <ArrowUpRight className="w-3 h-3" />
                  <span>Real-time Risk Monitoring</span>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2 glass-panel border-white/5 overflow-hidden">
              <CardHeader className="pb-0 border-b border-white/5 bg-white/[0.02]">
                <div className="flex items-center justify-between py-2">
                  <CardTitle className="text-sm font-headline flex items-center gap-2">
                    <Activity className="w-4 h-4 text-primary" /> Traffic Intelligence
                  </CardTitle>
                  <div className="flex gap-2">
                    <Badge variant="outline" className="text-[10px] border-primary/30 text-primary bg-primary/5">Incoming</Badge>
                    <Badge variant="outline" className="text-[10px] border-destructive/30 text-destructive bg-destructive/5">Suspicious</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6 h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={TRAFFIC_DATA}>
                    <defs>
                      <linearGradient id="colorIn" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorSusp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'rgba(255,255,255,0.4)', fontSize: 10}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: 'rgba(255,255,255,0.4)', fontSize: 10}} />
                    <Tooltip 
                      contentStyle={{backgroundColor: 'hsl(var(--card))', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '12px'}}
                      itemStyle={{color: '#fff'}}
                    />
                    <Area type="monotone" dataKey="incoming" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorIn)" />
                    <Area type="monotone" dataKey="suspicious" stroke="hsl(var(--destructive))" fillOpacity={1} fill="url(#colorSusp)" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="glass-panel border-white/5">
              <CardContent className="pt-6 h-full">
                <AICopilotWidget />
              </CardContent>
            </Card>
          </div>

          {/* Main Action Area */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Live Threat Feed */}
            <Card className="lg:col-span-2 glass-panel border-white/5 flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
                <CardTitle className="text-lg font-headline flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-primary" /> Live Detection Stream (Suricata)
                </CardTitle>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="h-8 text-[10px] uppercase font-bold tracking-widest text-muted-foreground hover:text-white">
                    Export Logs
                  </Button>
                  <Button variant="outline" size="sm" className="h-8 text-[10px] uppercase font-bold tracking-widest border-primary/20 bg-primary/5 text-primary">
                    Live View
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <ThreatFeed />
              </CardContent>
            </Card>

            {/* Network Topology & Quick Response */}
            <div className="space-y-6">
              <Card className="glass-panel border-white/5 overflow-hidden">
                <CardHeader className="pb-4">
                  <CardTitle className="text-sm font-headline flex items-center gap-2">
                    <Globe className="w-4 h-4 text-primary" /> Network Topology
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <NetworkTopology />
                </CardContent>
              </Card>

              <Card className="glass-panel border-white/5">
                <CardHeader>
                  <CardTitle className="text-sm font-headline flex items-center gap-2">
                    <Zap className="w-4 h-4 text-accent" /> Active Countermeasures
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:border-accent/30 transition-all cursor-pointer group">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-accent/10 flex items-center justify-center text-accent">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-tight">NFQUEUE Isolation</span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-accent" />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:border-primary/30 transition-all cursor-pointer group">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center text-primary">
                        <AlertCircle className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-tight">Update Suricata Rules</span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                  </div>
                  <Button className="w-full mt-2 h-10 bg-accent hover:bg-accent/80 text-white font-headline tracking-tighter glow-accent border-none">
                    OPEN PLAYBOOK CENTER
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
