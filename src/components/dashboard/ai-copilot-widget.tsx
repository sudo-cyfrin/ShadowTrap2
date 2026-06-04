
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { RefreshCw, BrainCircuit } from "lucide-react";

const INSIGHTS = [
  "Detected lateral movement pattern consistent with APT28. Recommending host isolation for HR-VDI-04.",
  "Unusual outbound traffic detected to known C2 infrastructure (IP: 185.25.12.34). Source: Internal-DB-Primary.",
  "Multiple failed login attempts followed by a successful login on Global-VPN-Entry. Potential brute-force success.",
  "AI Analysis complete: 85% confidence that the current alert on Endpoint-User-02 is a false positive based on historical behavior."
];

export function AICopilotWidget() {
  const [insight, setInsight] = useState("");
  const [index, setIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const currentInsight = INSIGHTS[index];
    let i = 0;
    
    // Clear any existing timer and reset local state
    if (timerRef.current) clearInterval(timerRef.current);
    setInsight("");
    setIsTyping(true);

    timerRef.current = setInterval(() => {
      i++;
      if (i > currentInsight.length) {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setIsTyping(false);
      } else {
        setInsight(currentInsight.substring(0, i));
      }
    }, 30);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [index]);

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-5 h-5 text-primary animate-pulse" />
          <h3 className="font-headline text-lg tracking-tight">AI Analyst</h3>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setIndex((prev) => (prev + 1) % INSIGHTS.length)} 
          className="h-8 w-8 text-muted-foreground hover:text-primary"
        >
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1 glass-panel rounded-xl p-4 mb-4 relative overflow-hidden group min-h-[120px]">
        <div className="absolute top-0 left-0 w-1 h-full bg-primary/40 group-hover:bg-primary transition-colors" />
        <div className="text-sm font-medium leading-relaxed font-body">
          {insight}
          {isTyping && <span className="inline-block w-1.5 h-4 ml-1 bg-primary animate-pulse align-middle" />}
        </div>
        {!isTyping && (
          <div className="mt-4 flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <Button size="sm" variant="outline" className="h-7 text-[10px] bg-primary/5 hover:bg-primary/20 border-primary/20">
              Isolate Asset
            </Button>
            <Button size="sm" variant="outline" className="h-7 text-[10px] bg-white/5 border-white/10">
              Enrich IOCs
            </Button>
            <Button size="sm" variant="outline" className="h-7 text-[10px] bg-white/5 border-white/10">
              View Evidence
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="glass-panel rounded-xl p-3 flex flex-col justify-center">
          <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Confidence</span>
          <span className="text-xl font-headline font-bold text-primary">94.2%</span>
        </div>
        <div className="glass-panel rounded-xl p-3 flex flex-col justify-center">
          <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Processing</span>
          <span className="text-xl font-headline font-bold text-accent">Realtime</span>
        </div>
      </div>
    </div>
  );
}
