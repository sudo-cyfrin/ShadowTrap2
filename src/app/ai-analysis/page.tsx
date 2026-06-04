
"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BrainCircuit, Send, User, Bot, Sparkles, AlertTriangle } from "lucide-react";
import { aiCopilotIncidentInvestigation } from "@/ai/flows/ai-copilot-incident-investigation-flow";
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';

export default function AIAnalysisPage() {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', content: string }[]>([
    { role: 'ai', content: "Hello Analyst. I am ShadowTrap AI. I've analyzed the recent Suricata stream. How can I assist you with your investigation today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const db = useFirestore();
  const { data: recentAlerts } = useCollection(
    db ? query(collection(db, 'alerts'), orderBy('timestamp', 'desc'), limit(5)) : null
  );

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const incidentContext = recentAlerts 
        ? JSON.stringify(recentAlerts.map(a => ({ 
            type: a.event_type, 
            src: a.src_ip, 
            dest: a.dest_ip, 
            severity: a.severity,
            signature: a.signature 
          })))
        : "No recent alerts detected.";

      const result = await aiCopilotIncidentInvestigation({
        chatHistory: messages.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.content }] })),
        userMessage: userMessage,
        incidentDetails: incidentContext
      });

      setMessages(prev => [...prev, { role: 'ai', content: result.aiResponse }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', content: "I'm sorry, I encountered an error while processing your request. Please check system logs." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header />
        <main className="flex-1 flex flex-col p-8 max-w-[1200px] mx-auto w-full overflow-hidden">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center glow-primary border border-primary/40">
                <BrainCircuit className="text-primary w-7 h-7" />
              </div>
              <div>
                <h1 className="text-2xl font-headline font-bold">AI Threat Copilot</h1>
                <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Augmented Incident Response</p>
              </div>
            </div>
            {recentAlerts && recentAlerts.length > 0 && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-[10px] font-bold">
                <AlertTriangle className="w-3 h-3" />
                <span>{recentAlerts.length} RECENT CRITICAL EVENTS IN CONTEXT</span>
              </div>
            )}
          </div>

          <Card className="flex-1 glass-panel border-white/5 flex flex-col overflow-hidden">
            <ScrollArea className="flex-1 p-6" viewportRef={scrollRef}>
              <div className="space-y-6">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      msg.role === 'user' ? 'bg-accent/20 text-accent' : 'bg-primary/20 text-primary'
                    }`}>
                      {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                    </div>
                    <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-accent/10 border border-accent/20 rounded-tr-none' 
                        : 'bg-white/5 border border-white/10 rounded-tl-none'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex gap-4 animate-pulse">
                    <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                      <Bot className="w-5 h-5 text-primary" />
                    </div>
                    <div className="max-w-[80%] p-4 rounded-2xl bg-white/5 border border-white/10 rounded-tl-none italic text-muted-foreground text-sm">
                      ShadowTrap is analyzing logs and crafting a response...
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
            
            <div className="p-4 border-t border-white/5 bg-white/[0.02]">
              <div className="relative flex gap-2">
                <Input 
                  placeholder="Ask about lateral movement, suspicious IPs, or MITRE tactics..." 
                  className="flex-1 bg-white/5 border-white/10 focus-visible:ring-primary/40 h-12"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                />
                <Button 
                  onClick={handleSend}
                  disabled={isLoading || !input.trim()}
                  className="w-12 h-12 p-0 bg-primary hover:bg-primary/80 text-white rounded-xl"
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
              <div className="mt-3 flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                <button 
                  onClick={() => setInput("Summarize the latest critical alerts.")}
                  className="whitespace-nowrap px-3 py-1 rounded-full border border-white/10 text-[10px] font-bold text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors flex items-center gap-1.5"
                >
                  <Sparkles className="w-3 h-3" /> Summarize Alerts
                </button>
                <button 
                  onClick={() => setInput("Analyze network traffic for beaconing.")}
                  className="whitespace-nowrap px-3 py-1 rounded-full border border-white/10 text-[10px] font-bold text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors flex items-center gap-1.5"
                >
                  <BrainCircuit className="w-3 h-3" /> Check Beaconing
                </button>
              </div>
            </div>
          </Card>
        </main>
      </div>
    </div>
  );
}
