"use client";

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BrainCircuit, 
  Send, 
  User, 
  Bot, 
  Sparkles, 
  AlertTriangle, 
  Terminal, 
  ShieldCheck, 
  Zap,
  Info
} from "lucide-react";
import { aiCopilotIncidentInvestigation } from "@/ai/flows/ai-copilot-incident-investigation-flow";
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';

export default function AIAnalysisPage() {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', content: string, methodology?: string }[]>([
    { 
      role: 'ai', 
      content: "System initialized. I am your ShadowTrap AI SOC Assistant. I have indexed the latest Suricata telemetry. How shall we begin the investigation?" 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const db = useFirestore();

  const alertsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'alerts'), orderBy('timestamp', 'desc'), limit(10));
  }, [db]);

  const { data: recentAlerts } = useCollection(alertsQuery);

  useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages]);

  const handleSend = async (overrideMessage?: string) => {
    const messageToSend = overrideMessage || input;
    if (!messageToSend.trim() || isLoading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: messageToSend }]);
    setIsLoading(true);

    try {
      const incidentContext = recentAlerts 
        ? JSON.stringify(recentAlerts.map(a => ({ 
            type: a.event_type, 
            src: a.src_ip, 
            dest: a.dest_ip, 
            severity: a.severity,
            signature: a.signature,
            timestamp: a.timestamp
          })))
        : "No recent alerts detected in the stream.";

      const result = await aiCopilotIncidentInvestigation({
        chatHistory: messages.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.content }] })),
        userMessage: messageToSend,
        incidentDetails: `Current Live Alerts: ${incidentContext}`
      });

      setMessages(prev => [...prev, { 
        role: 'ai', 
        content: result.aiResponse,
        methodology: result.analysisMethodology
      }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', content: "CRITICAL ERROR: Failed to process incident query. Check API status." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const SUGGESTED_QUERIES = [
    "Summarize the last 10 alerts",
    "Identify most suspicious IP",
    "Explain attack methodology",
    "Recommend playbook response"
  ];

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header />
        <main className="flex-1 flex flex-col p-8 max-w-[1400px] mx-auto w-full overflow-hidden">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center glow-primary border border-primary/30">
                <BrainCircuit className="text-primary w-8 h-8" />
              </div>
              <div>
                <h1 className="text-3xl font-headline font-bold tracking-tight">AI Threat Intel</h1>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px] font-bold">LIVE ENGINE</Badge>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Augmented Response Unit</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
               {recentAlerts && (
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Active Context</span>
                    <span className="text-sm font-headline font-bold text-primary">{recentAlerts.length} LOG ENTRIES</span>
                  </div>
               )}
               <Button variant="outline" size="sm" className="h-9 border-white/10 hover:bg-white/5 gap-2" onClick={() => setMessages([{ role: 'ai', content: "Memory cleared. Standing by for new telemetry analysis." }])}>
                 Clear Session
               </Button>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 overflow-hidden">
            {/* Chat Area */}
            <Card className="lg:col-span-3 glass-panel border-white/5 flex flex-col overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/40 via-accent/40 to-primary/40" />
              
              <ScrollArea className="flex-1 p-6" ref={scrollRef}>
                <div className="space-y-8 max-w-[900px] mx-auto">
                  {messages.map((msg, i) => (
                    <div key={i} className={`flex gap-6 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border ${
                        msg.role === 'user' 
                          ? 'bg-accent/10 border-accent/30 text-accent' 
                          : 'bg-primary/10 border-primary/30 text-primary'
                      }`}>
                        {msg.role === 'user' ? <User className="w-6 h-6" /> : <Terminal className="w-6 h-6" />}
                      </div>
                      <div className={`flex flex-col gap-2 max-w-[85%] ${msg.role === 'user' ? 'items-end' : ''}`}>
                        <div className={`p-5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                          msg.role === 'user' 
                            ? 'bg-accent/5 border border-accent/20 rounded-tr-none text-right font-medium' 
                            : 'bg-white/[0.03] border border-white/10 rounded-tl-none font-body shadow-xl'
                        }`}>
                          {msg.content}
                        </div>
                        {msg.methodology && (
                          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/5 border border-emerald-500/10 text-[10px] text-emerald-500 font-bold uppercase tracking-tight">
                            <ShieldCheck className="w-3 h-3" />
                            {msg.methodology}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex gap-6 animate-pulse">
                      <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/40">
                        <Zap className="w-6 h-6 text-primary animate-bounce" />
                      </div>
                      <div className="max-w-[80%] p-5 rounded-2xl bg-white/5 border border-white/10 rounded-tl-none italic text-muted-foreground text-sm font-headline">
                        Correlating telemetry and weighing impact...
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
              
              <div className="p-6 border-t border-white/5 bg-white/[0.01]">
                <div className="flex flex-wrap gap-2 mb-4">
                  {SUGGESTED_QUERIES.map((q) => (
                    <Button 
                      key={q} 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleSend(q)}
                      className="text-[10px] font-bold h-7 border border-white/5 bg-white/5 hover:bg-primary/10 hover:text-primary transition-all uppercase tracking-tighter"
                    >
                      {q}
                    </Button>
                  ))}
                </div>
                <div className="relative flex gap-3">
                  <Input 
                    placeholder="Analyze recent incidents, correlate source IPs, or recommend countermeasures..." 
                    className="flex-1 bg-white/5 border-white/10 focus-visible:ring-primary/40 h-14 rounded-xl text-sm"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  />
                  <Button 
                    onClick={() => handleSend()}
                    disabled={isLoading || !input.trim()}
                    className="w-14 h-14 p-0 bg-primary hover:bg-primary/80 text-white rounded-xl shadow-lg glow-primary border-none"
                  >
                    <Send className="w-6 h-6" />
                  </Button>
                </div>
              </div>
            </Card>

            {/* Side Intel Panel */}
            <div className="space-y-6">
              <Card className="glass-panel border-white/5 p-5">
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
                  <Info className="w-4 h-4 text-primary" /> Analysis Engine
                </h3>
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-white uppercase">Neural Weighting</p>
                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-primary w-4/5 glow-primary" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-white uppercase">Log Correlation</p>
                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-accent w-2/3 glow-accent" />
                    </div>
                  </div>
                  <div className="pt-4 border-t border-white/5">
                    <p className="text-[10px] text-muted-foreground leading-relaxed">
                      ShadowTrap AI uses heuristic modeling and signature mapping to separate noise from targeted exploitation attempts.
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="glass-panel border-white/5 p-5">
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-accent" /> Quick Actions
                </h3>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start text-[10px] h-9 border-white/5 bg-white/5 uppercase tracking-tighter font-bold">
                    Generate Incident PDF
                  </Button>
                  <Button variant="outline" className="w-full justify-start text-[10px] h-9 border-white/5 bg-white/5 uppercase tracking-tighter font-bold">
                    Export IOCs to MISP
                  </Button>
                  <Button variant="outline" className="w-full justify-start text-[10px] h-9 border-white/5 bg-white/5 uppercase tracking-tighter font-bold">
                    Update Firewalls
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
