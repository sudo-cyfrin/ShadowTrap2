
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
import { collection, query, orderBy, limit } from 'firebase/firestore';

export default function DashboardPage() {
  const db = useFirestore();
  
  // Fetch fewer alerts for metrics to save on quota
  const chartQuery = React.useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'alerts'), orderBy('timestamp', 'desc'), limit(50));
  }, [db]);

  const { data: alerts } = useCollection(chartQuery);
  
  // Weighted Risk Score Calculation
  const riskScore = React.useMemo(() => {
    if (!alerts || alerts.length === 0) return 0;
    
    // Weight constants for different severities
    const weights = {
      'Critical': 1.0,
      'High': 0.6,
      'Medium': 0.2,
      'Low': 0.05
    };

    const weightedSum = alerts.reduce((acc, alert) => {
      const weight = weights[alert.severity as keyof typeof weights] || 0;
      return acc + weight;
    }, 0);

    // Normalize score (0-100) based on average severity over the sample
    const maxPossibleWeight = alerts.length * 1.0;
    const normalizedScore = (weightedSum / maxPossibleWeight) * 100;
    
    // Apply a floor/ceiling for visualization
    return Math.min(100, Math.floor(normalizedScore));
  }, [alerts]);

  // Transform Firestore alerts into chart data
  const chartData = React.useMemo(() => {
    const buckets: Record<string, { name: string, incoming: number, suspicious: number }> = {};
    const now = new Date();
    
    // Create hourly buckets for the last 12 hours in chronological order
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 60 * 60 * 1000);
      const hour = d.getHours();
      const timeStr = hour.toString().padStart(2, '0') + ':00';
      buckets[timeStr] = { name: timeStr, incoming: 0, suspicious: 0 };
    }

    if (alerts) {
      alerts.forEach(alert => {
        const alertTime = new Date(alert.timestamp);
        if (isNaN(alertTime.getTime())) return;
        
        // Map alert to the nearest hourly bucket key
        const hourStr = alertTime.getHours().toString().padStart(2, '0') + ':00';
        
        if (buckets[hourStr]) {
          buckets[hourStr].incoming += 1;
          if (alert.severity === 'Critical' || alert.severity === 'High') {
            buckets[hourStr].suspicious += 1;
          }
        }
      });
    }

    return Object.values(buckets);
  }, [alerts]);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8 space-y-8 max-w-[1600px] mx-auto w-full">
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
                  <span>Weighted Heuristic Analysis</span>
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
                  <AreaChart data={chartData}>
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
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: 'rgba(255,255,255,0.4)', fontSize: 10}} 
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: 'rgba(255,255,255,0.4)', fontSize: 10}} 
                    />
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

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
