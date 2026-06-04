
"use client";

import React, { useMemo } from 'react';
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShieldAlert, Info, Clock, ArrowRight, AlertCircle, Ban } from "lucide-react";
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';

interface ThreatFeedProps {
  searchTerm?: string;
}

export function ThreatFeed({ searchTerm = '' }: ThreatFeedProps) {
  const db = useFirestore();
  
  const alertsQuery = useMemo(() => {
    if (!db) return null;
    return query(
      collection(db, 'alerts'),
      orderBy('timestamp', 'desc'),
      limit(40) // Reduced limit to save on quota
    );
  }, [db]);

  const { data: alerts, loading, error } = useCollection(alertsQuery);

  const filteredAlerts = useMemo(() => {
    if (!alerts) return [];
    if (!searchTerm || searchTerm.trim() === '') return alerts;
    
    const term = searchTerm.toLowerCase().trim();
    return alerts.filter((alert: any) => 
      alert.signature?.toLowerCase().includes(term) ||
      alert.src_ip?.toLowerCase().includes(term) ||
      alert.dest_ip?.toLowerCase().includes(term) ||
      alert.event_type?.toLowerCase().includes(term) ||
      alert.severity?.toLowerCase().includes(term)
    );
  }, [alerts, searchTerm]);

  const getSeverityColor = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return 'text-destructive border-destructive/50 bg-destructive/10';
      case 'high': return 'text-orange-500 border-orange-500/50 bg-orange-500/10';
      case 'medium': return 'text-yellow-500 border-yellow-500/50 bg-yellow-500/10';
      case 'low': return 'text-blue-500 border-blue-500/50 bg-blue-500/10';
      default: return 'text-muted-foreground border-muted/50 bg-muted/10';
    }
  };

  const formatTime = (ts: string) => {
    try {
      if (!ts) return 'N/A';
      return new Date(ts).toLocaleTimeString();
    } catch {
      return 'N/A';
    }
  };

  if (error) {
    const isQuotaError = error.code === 'resource-exhausted' || error.message.includes('Quota exceeded') || error.message.includes('429');
    
    return (
      <div className="p-8 flex flex-col items-center justify-center text-center space-y-4 border border-destructive/20 rounded-xl bg-destructive/5">
        {isQuotaError ? <Ban className="w-12 h-12 text-destructive animate-pulse" /> : <AlertCircle className="w-10 h-10 text-destructive animate-pulse" />}
        <div>
          <h3 className="text-sm font-bold text-destructive uppercase tracking-widest">
            {isQuotaError ? "Quota Exceeded (429)" : "Connection Error"}
          </h3>
          <p className="text-[10px] text-muted-foreground mt-2 max-w-[300px] mx-auto leading-relaxed italic">
            {isQuotaError 
              ? "The system has reached its daily data limit or request rate limit. Please wait a few minutes or check your Firebase usage limits in the Google Cloud Console."
              : `System Error: ${error.message}`}
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-12 flex flex-col items-center justify-center space-y-4">
        <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-[0.3em] animate-pulse">Syncing Cloud Node</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[500px] pr-4">
      <div className="space-y-3">
        {filteredAlerts.map((item: any) => (
          <div key={item.id} className="group flex flex-col p-3 rounded-lg bg-white/5 border border-white/5 hover:border-primary/30 transition-all">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${item.severity === 'Critical' ? 'bg-destructive/20 text-destructive' : 'bg-primary/10 text-primary'}`}>
                  {item.severity === 'Critical' ? <ShieldAlert className="w-4 h-4" /> : <Info className="w-4 h-4" />}
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold tracking-tight leading-none truncate max-w-[200px]">{item.signature || item.event_type}</p>
                    <Badge variant="outline" className={`text-[10px] h-4 py-0 ${getSeverityColor(item.severity)}`}>
                      {item.severity}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1 font-mono"><Clock className="w-3 h-3" /> {formatTime(item.timestamp)}</span>
                    <span>•</span>
                    <span className="font-mono">{item.src_ip}</span>
                    <ArrowRight className="w-2 h-2" />
                    <span className="font-mono">{item.dest_ip}</span>
                  </div>
                </div>
              </div>
              <Badge variant="secondary" className="text-[10px] bg-white/5 font-code">
                {item.status || 'Active'}
              </Badge>
            </div>
          </div>
        ))}
        {filteredAlerts.length === 0 && (
          <div className="p-12 text-center text-muted-foreground border border-dashed border-white/10 rounded-xl">
            <ShieldAlert className="w-8 h-8 text-muted-foreground/20 mx-auto mb-3" />
            <p className="text-xs font-bold uppercase tracking-widest">No matching threats</p>
            <p className="text-[10px] mt-1 opacity-50">Try adjusting your filters.</p>
          </div>
        )}
      </div>
    </ScrollArea>
  );
}
