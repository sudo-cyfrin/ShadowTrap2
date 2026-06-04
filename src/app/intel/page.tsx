
"use client";

import React from 'react';
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { 
  Globe, 
  ShieldAlert, 
  Activity, 
  Lock, 
  Search, 
  Terminal,
  Database,
  Fingerprint,
  Zap,
  Download
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function IntelPage() {
  const EMERGING_IOCS = [
    { type: 'IP', value: '185.25.12.34', classification: 'C2 Server', source: 'AlienVault' },
    { type: 'HASH', value: '452a88f7b32c98f', classification: 'Ransomware', source: 'MISP' },
    { type: 'DOMAIN', value: 'malware-drop.top', classification: 'Phishing', source: 'ShadowTrap Labs' },
    { type: 'IP', value: '103.45.122.10', classification: 'Brute Force', source: 'HoneyDB' },
  ];

  const handleDownloadDigest = () => {
    const reportData = {
      reportType: "Threat Intelligence Digest",
      timestamp: new Date().toISOString(),
      indexedIOCs: EMERGING_IOCS,
      globalStatus: "Optimal",
      aptTrackingCount: 42,
      analysis: "ShadowTrap is currently prioritizing C2 beaconing signatures identified in the HR-VDI subnet. These match patterns recently observed in the Gootloader campaign."
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `shadowtrap-intel-digest-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground font-body">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header />
        <main className="flex-1 p-8 space-y-8 max-w-[1600px] mx-auto w-full overflow-y-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-headline font-bold tracking-tight">Threat Intelligence</h1>
              <p className="text-muted-foreground">Proactive analysis of global adversary tactics, techniques, and procedures (TTPs).</p>
            </div>
            <div className="flex gap-2">
               <Badge variant="outline" className="border-primary/30 text-primary bg-primary/5 uppercase font-bold tracking-widest px-3 py-1">
                 MISP Sync: Active
               </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="glass-panel border-white/5 p-6 flex flex-col justify-between">
               <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 rounded-xl bg-primary/10 text-primary">
                    <Database className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Global IOCs</p>
                    <p className="text-2xl font-headline font-bold">1.2M+</p>
                  </div>
               </div>
               <p className="text-[10px] text-muted-foreground leading-relaxed italic">
                 Indexed from MISP, AlienVault, and OSINT feeds.
               </p>
            </Card>
            <Card className="glass-panel border-white/5 p-6 flex flex-col justify-between">
               <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 rounded-xl bg-accent/10 text-accent">
                    <Fingerprint className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Active APTs</p>
                    <p className="text-2xl font-headline font-bold">42</p>
                  </div>
               </div>
               <p className="text-[10px] text-muted-foreground leading-relaxed italic">
                 Tracked advanced persistent threat groups targeting this sector.
               </p>
            </Card>
            <Card className="glass-panel border-white/5 p-6 flex flex-col justify-between">
               <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500">
                    <Zap className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Blocklist Health</p>
                    <p className="text-2xl font-headline font-bold">Optimal</p>
                  </div>
               </div>
               <p className="text-[10px] text-muted-foreground leading-relaxed italic">
                 All local rulesets are synced with global intelligence updates.
               </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 glass-panel border-white/5 overflow-hidden">
              <CardHeader className="border-b border-white/5 bg-white/[0.02]">
                <CardTitle className="text-lg font-headline flex items-center gap-2">
                  <Globe className="w-5 h-5 text-primary" /> Global Attack Propagation
                </CardTitle>
              </CardHeader>
              <CardContent className="h-[400px] flex items-center justify-center relative bg-black/40 p-0">
                <div className="absolute inset-0 opacity-10 flex items-center justify-center pointer-events-none">
                   <Globe className="w-64 h-64 text-primary animate-pulse" />
                </div>
                
                {/* Visualizing Neural Mapping */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-full h-full relative overflow-hidden">
                    {/* Simulated "Neural" Connections */}
                    {[...Array(6)].map((_, i) => (
                      <div 
                        key={i} 
                        className="absolute h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent"
                        style={{
                          width: '100%',
                          top: `${15 + i * 15}%`,
                          left: `${(i % 2) * -20}%`,
                          transform: `rotate(${i * 10 - 25}deg)`,
                          animation: `pulse ${2 + i}s infinite alternate`
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div className="text-center space-y-4 relative z-10 p-8">
                   <Activity className="w-12 h-12 text-primary mx-auto opacity-40" />
                   <h4 className="text-sm font-bold text-white uppercase tracking-[0.3em]">Neural Traffic Mapping</h4>
                   <p className="text-[11px] text-muted-foreground italic max-w-lg mx-auto leading-relaxed">
                     This visualization correlates outbound honeypot probes with global botnet command centers. 
                     **Neural Mapping** uses heuristic weighting to identify the origin of fragmented reconnaissance packets.
                   </p>
                   <div className="flex justify-center gap-4 pt-4">
                     <div className="flex flex-col items-center">
                       <span className="text-[10px] font-bold text-primary uppercase">Nodes</span>
                       <span className="text-lg font-headline font-bold">148</span>
                     </div>
                     <div className="flex flex-col items-center border-l border-white/10 pl-4">
                       <span className="text-[10px] font-bold text-accent uppercase">Pathways</span>
                       <span className="text-lg font-headline font-bold">1,024</span>
                     </div>
                   </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-panel border-white/5">
              <CardHeader className="border-b border-white/5 bg-white/[0.02]">
                <CardTitle className="text-lg font-headline flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-destructive" /> Emerging IOCs
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                {EMERGING_IOCS.map((ioc, i) => (
                  <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-destructive/30 transition-all group">
                    <div className="flex justify-between items-start mb-2">
                       <Badge className="bg-destructive/10 text-destructive border-destructive/20 text-[8px] uppercase">{ioc.type}</Badge>
                       <span className="text-[9px] text-muted-foreground font-mono">{ioc.source}</span>
                    </div>
                    <p className="text-xs font-bold font-mono text-white mb-1 truncate">{ioc.value}</p>
                    <div className="flex items-center justify-between">
                       <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{ioc.classification}</p>
                       <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity">
                         <Search className="w-3 h-3 text-primary" />
                       </Button>
                    </div>
                  </div>
                ))}
                
                <div className="pt-4 border-t border-white/5 space-y-3">
                   <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Analysis Summary</p>
                   <div className="p-3 rounded-lg bg-primary/5 border border-primary/10 text-[10px] leading-relaxed italic text-muted-foreground">
                     ShadowTrap is currently prioritizing **C2 beaconing** signatures identified in the HR-VDI subnet. These match patterns recently observed in the **Gootloader** campaign.
                   </div>
                   <Button 
                    onClick={handleDownloadDigest}
                    className="w-full h-10 bg-accent hover:bg-accent/80 text-white uppercase font-bold text-[10px] tracking-widest gap-2"
                   >
                     <Download className="w-3 h-3" /> Download Full Intel Digest
                   </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
