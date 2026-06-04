
"use client";

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { 
  Ghost, 
  ShieldAlert, 
  Plus, 
  Activity, 
  Terminal, 
  Globe, 
  Target,
  Server,
  Zap,
  Play,
  ArrowRight,
  BrainCircuit
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCollection, useFirestore } from '@/firebase';
import { collection, addDoc, doc, updateDoc, increment } from 'firebase/firestore';

export default function DeceptionPage() {
  const db = useFirestore();

  const honeypotsQuery = useMemo(() => {
    if (!db) return null;
    return collection(db, 'honeypots');
  }, [db]);

  const { data: honeypots, loading } = useCollection(honeypotsQuery);

  const deployDecoy = async () => {
    if (!db) return;
    const types = ["HTTP", "SSH", "Telnet", "SMB", "FTP"];
    const type = types[Math.floor(Math.random() * types.length)];
    const ip = `192.168.200.${Math.floor(Math.random() * 20) + 200}`;
    
    addDoc(collection(db, 'honeypots'), {
      name: `${type} Decoy Node`,
      type: type,
      ip: ip,
      status: "Active",
      hits: 0,
      last_hit: null
    });
  };

  const simulateHit = (honeypotId: string) => {
    if (!db) return;
    const hpRef = doc(db, 'honeypots', honeypotId);
    updateDoc(hpRef, {
      hits: increment(1),
      last_hit: new Date().toISOString(),
      status: "Compromised"
    });
  };

  const totalHits = useMemo(() => {
    return honeypots?.reduce((acc, hp) => acc + (hp.hits || 0), 0) || 0;
  }, [honeypots]);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8 space-y-8 max-w-[1600px] mx-auto w-full">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-headline font-bold tracking-tight">Deception Technology</h1>
              <p className="text-muted-foreground">Orchestrate virtual decoys and monitor adversary engagement.</p>
            </div>
            <Button onClick={deployDecoy} className="bg-accent hover:bg-accent/80 text-white gap-2 font-headline glow-accent border-none">
              <Plus className="w-4 h-4" /> DEPLOY NEW DECOY
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="glass-panel border-white/5">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-accent/10 text-accent">
                    <Ghost className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-[0.2em]">Active Decoys</p>
                    <p className="text-3xl font-headline font-bold">{honeypots?.length || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="glass-panel border-white/5">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/10 text-primary">
                    <Target className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-[0.2em]">Honeypot Hits</p>
                    <p className="text-3xl font-headline font-bold">{totalHits}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="glass-panel border-white/5">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500">
                    <Activity className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-[0.2em]">Engagement Rate</p>
                    <p className="text-3xl font-headline font-bold">High</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 glass-panel border-white/5">
              <CardHeader className="border-b border-white/5 bg-white/[0.02]">
                <CardTitle className="text-lg font-headline flex items-center gap-2">
                  <Server className="w-5 h-5 text-accent" /> Decoy Fleet Status
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {honeypots?.map((hp: any) => (
                    <div key={hp.id} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-accent/30 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
                          <Terminal className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-bold">{hp.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-mono text-muted-foreground">{hp.ip}</span>
                            <Badge variant="outline" className="text-[8px] h-4 uppercase">{hp.type}</Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right mr-4">
                          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Hits</p>
                          <p className="text-lg font-headline font-bold text-accent">{hp.hits || 0}</p>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => simulateHit(hp.id)}
                            className="h-8 border-white/5 bg-white/5 gap-2 text-[10px] font-bold uppercase"
                          >
                            <Play className="w-3 h-3" /> Simulate Hit
                          </Button>
                          {hp.status === 'Compromised' && (
                            <Link href="/ai-analysis">
                              <Button className="h-8 bg-primary/10 hover:bg-primary/20 text-primary border-primary/20 gap-2 text-[10px] font-bold uppercase w-full">
                                <BrainCircuit className="w-3 h-3" /> Analyze Attack
                              </Button>
                            </Link>
                          )}
                        </div>
                        <Badge className={hp.status === 'Active' ? 'bg-emerald-500' : 'bg-destructive'}>
                          {hp.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {(!honeypots || honeypots.length === 0) && !loading && (
                    <div className="text-center py-20">
                      <Zap className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                      <p className="text-muted-foreground italic">No virtual decoys deployed on the network.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-panel border-white/5">
              <CardHeader className="border-b border-white/5 bg-white/[0.02]">
                <CardTitle className="text-lg font-headline flex items-center gap-2">
                  <Globe className="w-5 h-5 text-primary" /> Active Engagement
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-6">
                  <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                    <p className="text-xs font-bold text-primary uppercase tracking-widest mb-2">Adversary Tactic</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      To see live data, ensure your <code className="text-primary font-mono text-[10px]">iptables</code> rules are redirecting traffic from decoy IPs to a local port monitored by Suricata.
                    </p>
                  </div>
                  
                  <div className="space-y-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Engagement Monitor</p>
                    <div className="h-[200px] w-full bg-black/40 rounded-xl border border-white/5 relative overflow-hidden flex flex-col items-center justify-center p-6 text-center">
                       <Activity className="w-10 h-10 text-accent opacity-40 mb-2 animate-pulse" />
                       <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-tight">
                         Awaiting Redirection Hits...
                       </span>
                       <p className="text-[9px] text-muted-foreground mt-2 italic">
                         The bridge script will detect destination IP matches automatically.
                       </p>
                    </div>
                  </div>

                  <Link href="/reports">
                    <Button variant="outline" className="w-full h-10 border-white/5 bg-white/5 uppercase tracking-widest font-bold text-[10px] hover:bg-accent hover:text-white">
                      Download Deception Audit
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}

