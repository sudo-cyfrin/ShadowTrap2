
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
  Info,
  Layers,
  Fingerprint,
  Cpu
} from "lucide-react";
import { aiCopilotIncidentInvestigation } from "@/ai/flows/ai-copilot-incident-investigation-flow";
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import ReactMarkdown from 'react-markdown';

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
    return query(collection(db, 'alerts'), orderBy('timestamp', 'desc'), limit(15));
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
    "Summarize current threats",
    "Correlate suspicious IPs",
    "Identify lateral movement",
    "Propose mitigation playbook"
  ];

  return (
    <div className="flex min-h-screen bg-background text-foreground font-body">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header />
        <main className="flex-1 flex flex-col p-8 max-w-[1500px] mx-auto w-full overflow-hidden">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center glow-primary border border-primary/30 shadow-[0_0_15px_rgba(0,163,255,0.2)]">
                <BrainCircuit className="text-primary w-8 h-8" />
              </div>
              <div>
                <h1 className="text-3xl font-headline font-bold tracking-tight">AI Threat Investigation</h1>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px] font-bold uppercase tracking-wider">Neural Engine Live</Badge>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-bold">Heuristic Analysis Protocol</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
               {recentAlerts && (
                  <div className="flex flex-col items-end mr-4">
                    <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Active Context</span>
                    <span className="text-sm font-headline font-bold text-primary">{recentAlerts.length} PACKET LOGS</span>
                  </div>
               )}
               <Button variant="outline" size="sm" className="h-9 border-white/10 hover:bg-white/5 gap-2 uppercase font-bold text-[10px]" onClick={() => setMessages([{ role: 'ai', content: "Context cleared. Standing by for telemetry analysis." }])}>
                 Reset Session
               </Button>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 overflow-hidden">
            {/* Chat Area */}
            <Card className="lg:col-span-3 glass-panel border-white/5 flex flex-col overflow-hidden relative shadow-2xl">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 via-accent/50 to-primary/50 opacity-50" />
              
              <ScrollArea className="flex-1 p-6" ref={scrollRef}>
                <div className="space-y-8 max-w-[1000px] mx-auto pb-8">
                  {messages.map((msg, i) => (
                    <div key={i} className={`flex gap-6 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border shadow-sm ${
                        msg.role === 'user' 
                          ? 'bg-accent/10 border-accent/30 text-accent' 
                          : 'bg-primary/10 border-primary/30 text-primary'
                      }`}>
                        {msg.role === 'user' ? <User className="w-5 h-5" /> : <Terminal className="w-5 h-5" />}
                      </div>
                      <div className={`flex flex-col gap-3 max-w-[85%] ${msg.role === 'user' ? 'items-end' : ''}`}>
                        <div className={`p-6 rounded-2xl text-sm leading-relaxed ${
                          msg.role === 'user' 
                            ? 'bg-accent/5 border border-accent/20 rounded-tr-none text-right font-medium' 
                            : 'bg-white/[0.02] border border-white/10 rounded-tl-none font-body shadow-inner'
                        }`}>
                          <div className="prose prose-invert prose-sm max-w-none">
                            <ReactMarkdown
                              components={{
                                h1: ({node, ...props}) => <h1 className="text-lg font-bold text-primary mt-4 mb-2" {...props} />,
                                h2: ({node, ...props}) => <h2 className="text-md font-bold text-primary mt-3 mb-1" {...props} />,
                                h3: ({node, ...props}) => <h3 className="text-sm font-bold text-white mt-2 mb-1" {...props} />,
                                strong: ({node, ...props}) => <strong className="text-primary font-bold bg-primary/5 px-1 rounded" {...props} />,
                                ul: ({node, ...props}) => <ul className="list-disc pl-4 space-y-1 my-2" {...props} />,
                                ol: ({node, ...props}) => <ol className="list-decimal pl-4 space-y-1 my-2" {...props} />,
                                code: ({node, ...props}) => <code className="bg-black/40 px-1.5 py-0.5 rounded font-mono text-[11px] text-emerald-400" {...props} />,
                                blockquote: ({node, ...props}) => <blockquote className="border-l-2 border-primary/40 pl-4 italic text-muted-foreground my-2" {...props} />,
                              }}
                            >
                              {msg.content}
                            </ReactMarkdown>
                          </div>
                        </div>
                        {msg.methodology && (
                          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/5 border border-emerald-500/10 text-[10px] text-emerald-500 font-bold uppercase tracking-tight shadow-sm w-fit">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            ANALYSIS: {msg.methodology}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex gap-6 animate-pulse">
                      <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/40 shadow-[0_0_10px_rgba(0,163,255,0.2)]">
                        <Bot className="w-5 h-5 text-primary animate-bounce" />
                      </div>
                      <div className="max-w-[80%] p-6 rounded-2xl bg-white/5 border border-white/10 rounded-tl-none italic text-muted-foreground text-sm font-headline tracking-tight">
                        Correlating Suricata logs and weighing threat vectors...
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
                      className="text-[10px] font-bold h-8 border border-white/5 bg-white/5 hover:bg-primary/10 hover:text-primary transition-all uppercase tracking-tighter"
                    >
                      {q}
                    </Button>
                  ))}
                </div>
                <div className="relative flex gap-3">
                  <Input 
                    placeholder="Analyze IP behavior, correlate signatures, or recommend mitigation..." 
                    className="flex-1 bg-white/5 border-white/10 focus-visible:ring-primary/40 h-14 rounded-xl text-sm shadow-inner"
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
              <Card className="glass-panel border-white/5 p-5 shadow-lg">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-5 flex items-center gap-2">
                  <Fingerprint className="w-4 h-4 text-primary" /> Cognitive Stack
                </h3>
                <div className="space-y-5">
                  <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 mb-4">
                     <div className="flex items-center gap-3 mb-2">
                        <Cpu className="w-4 h-4 text-primary" />
                        <span className="text-[10px] font-bold text-white uppercase tracking-widest">Active Engine</span>
                     </div>
                     <p className="text-xs font-headline font-bold text-primary">Gemini 2.5 Flash</p>
                     <p className="text-[10px] text-muted-foreground mt-1 font-medium italic">Low-latency Multimodal Correlation</p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center mb-1">
                      <p className="text-[10px] font-bold text-white uppercase tracking-wider">Pattern Correlation</p>
                      <span className="text-[10px] font-mono text-primary">88%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-primary w-[88%] glow-primary transition-all duration-1000" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center mb-1">
                      <p className="text-[10px] font-bold text-white uppercase tracking-wider">Signatures Mapping</p>
                      <span className="text-[10px] font-mono text-accent">72%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-accent w-[72%] glow-accent transition-all duration-1000" />
                    </div>
                  </div>
                  <div className="pt-5 border-t border-white/5">
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground leading-relaxed italic">
                      <Info className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                      Neural weighting is currently prioritizing Critical severity events from internal source IPs.
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="glass-panel border-white/5 p-5 shadow-lg">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-5 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-accent" /> Investigation Tools
                </h3>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start text-[10px] h-10 border-white/5 bg-white/5 uppercase tracking-wider font-bold hover:bg-white/10">
                    Generate Forensic Summary
                  </Button>
                  <Button variant="outline" className="w-full justify-start text-[10px] h-10 border-white/5 bg-white/5 uppercase tracking-wider font-bold hover:bg-white/10">
                    Export IOCs to Firewall
                  </Button>
                  <Button variant="outline" className="w-full justify-start text-[10px] h-10 border-white/5 bg-white/5 uppercase tracking-wider font-bold hover:bg-white/10">
                    Isolate Affected Assets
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
