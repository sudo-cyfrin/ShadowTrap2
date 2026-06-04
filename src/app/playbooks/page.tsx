
"use client";

import React, { useState } from 'react';
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { 
  Zap, 
  ShieldCheck, 
  Lock, 
  RefreshCw, 
  ChevronRight, 
  Play, 
  CheckCircle2, 
  ListChecks,
  AlertTriangle,
  History,
  Cpu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const PLAYBOOKS = [
  { 
    id: 1, 
    name: 'Malware Host Isolation', 
    category: 'Containment', 
    icon: Lock, 
    color: 'text-destructive',
    description: 'Automatically isolates internal assets showing C2 beaconing behavior.',
    steps: ['Detect Malicious Payload', 'Identify Source MAC', 'Insert IP into IPSET Blacklist', 'Disconnect DHCP Lease'],
    automationLevel: 95,
    lastRun: '2 hours ago'
  },
  { 
    id: 2, 
    name: 'Brute Force Auto-Block', 
    category: 'Prevention', 
    icon: ShieldCheck, 
    color: 'text-emerald-500',
    description: 'Blocks external IPs that exceed 5 failed SSH/Telnet attempts.',
    steps: ['Monitor Log Stream', 'Threshold Check (>5)', 'DNAT Redirection to Honeypot', 'Permanent Firewall Drop'],
    automationLevel: 100,
    lastRun: '15 mins ago'
  },
  { 
    id: 3, 
    name: 'Lateral Movement Investigation', 
    category: 'Analysis', 
    icon: Zap, 
    color: 'text-primary',
    description: 'Deploys AI agents to correlate internal traffic patterns across VLANs.',
    steps: ['Capture Internal PCAP', 'AI Heuristic Analysis', 'Graph Correlation', 'Risk Scoring'],
    automationLevel: 45,
    lastRun: 'Yesterday'
  },
  { 
    id: 4, 
    name: 'Suricata Rule Auto-Update', 
    category: 'Maintenance', 
    icon: RefreshCw, 
    color: 'text-accent',
    description: 'Syncs local IDS signatures with emerging threat feeds from MISP.',
    steps: ['Check MISP API', 'Verify Rule Integrity', 'Reload Suricata Engine', 'Validate Performance'],
    automationLevel: 100,
    lastRun: '6 hours ago'
  },
];

export default function PlaybooksPage() {
  const [activePlaybook, setActivePlaybook] = useState<typeof PLAYBOOKS[0] | null>(null);

  return (
    <div className="flex min-h-screen bg-background text-foreground font-body">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8 space-y-8 max-w-[1600px] mx-auto w-full">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-headline font-bold tracking-tight">Response Orchestration</h1>
              <p className="text-muted-foreground">Automated logic sequences triggered by Detection Engine events.</p>
            </div>
            <div className="flex gap-3">
               <Button variant="outline" className="border-white/10 hover:bg-white/5 font-bold text-[10px] uppercase">
                <History className="w-4 h-4 mr-2" /> Audit Logs
              </Button>
              <Button className="bg-primary hover:bg-primary/80 text-white font-headline glow-primary border-none">
                CREATE NEW PLAYBOOK
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {PLAYBOOKS.map((pb) => (
                  <Card 
                    key={pb.id} 
                    className={`glass-panel border-white/5 hover:border-primary/40 transition-all cursor-pointer group ${activePlaybook?.id === pb.id ? 'border-primary/50 bg-primary/5' : ''}`}
                    onClick={() => setActivePlaybook(pb)}
                  >
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className={`p-3 rounded-xl bg-white/5 ${pb.color}`}>
                          <pb.icon className="w-6 h-6" />
                        </div>
                        <Badge variant="outline" className="text-[8px] uppercase tracking-widest bg-white/5">
                          {pb.category}
                        </Badge>
                      </div>
                      <h3 className="font-headline font-bold text-lg mb-2">{pb.name}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-4 leading-relaxed">
                        {pb.description}
                      </p>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                          <span>Automation Level</span>
                          <span className="text-primary">{pb.automationLevel}%</span>
                        </div>
                        <Progress value={pb.automationLevel} className="h-1 bg-white/5" />
                      </div>

                      <div className="mt-6 flex items-center justify-between text-xs text-muted-foreground group-hover:text-primary transition-colors font-bold uppercase tracking-tighter">
                        <div className="flex items-center gap-1">
                          <History className="w-3 h-3" />
                          <span>Last run: {pb.lastRun}</span>
                        </div>
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              {activePlaybook ? (
                <Card className="glass-panel border-primary/20 shadow-2xl sticky top-24 overflow-hidden">
                  <div className="h-1 bg-primary" />
                  <CardHeader className="bg-primary/5">
                    <CardTitle className="text-lg font-headline flex items-center gap-3">
                      <Cpu className="w-5 h-5 text-primary" /> Workflow Inspector
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-6">
                    <div>
                      <h4 className="text-xl font-bold font-headline">{activePlaybook.name}</h4>
                      <p className="text-sm text-muted-foreground mt-1 italic">{activePlaybook.description}</p>
                    </div>

                    <div className="space-y-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Automation Steps</p>
                      <div className="space-y-2">
                        {activePlaybook.steps.map((step, idx) => (
                          <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/5">
                            <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 flex-shrink-0">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-xs font-medium text-white/80">{step}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 flex gap-3">
                      <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0" />
                      <div>
                        <p className="text-[10px] font-bold uppercase text-destructive tracking-widest">Safety Check</p>
                        <p className="text-[11px] text-destructive/80 mt-0.5 leading-relaxed">
                          Execution will trigger an NFQUEUE packet drop. Ensure DHCP lease exclusion is configured for bypass.
                        </p>
                      </div>
                    </div>

                    <Button className="w-full h-12 bg-primary hover:bg-primary/80 text-white font-headline tracking-widest gap-2 glow-primary border-none">
                      <Play className="w-4 h-4 fill-white" /> EXECUTE PLAYBOOK
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <Card className="glass-panel border-white/5 p-8 text-center flex flex-col items-center justify-center min-h-[400px]">
                  <ListChecks className="w-16 h-16 text-muted-foreground/20 mb-4" />
                  <h3 className="font-headline font-bold text-lg mb-2 text-muted-foreground">No Selection</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed max-w-[200px] mx-auto">
                    Select a playbook from the fleet to inspect its automation steps and safety parameters.
                  </p>
                </Card>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
