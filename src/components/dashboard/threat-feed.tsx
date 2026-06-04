
"use client";

import React from 'react';
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShieldAlert, Info, Clock, ArrowRight } from "lucide-react";
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';

export function ThreatFeed() {
  const db = useFirestore();
  
  const alertsQuery = React.useMemo(() => {
    if (!db) return null;
    return query(
      collection(db, 'alerts'),
      orderBy('timestamp', 'desc'),
      limit(20)
    );
  }, [db]);

  const { data: alerts, loading } = useCollection(alertsQuery);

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
      return new Date(ts).toLocaleTimeString();
    } catch {
      return 'N/A';
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground animate-pulse">Scanning packets...</div>;
  }

  return (
    <ScrollArea className="h-[400px] pr-4">
      <div className="space-y-3">
        {alerts?.map((item: any) => (
          <div key={item.id} className="group flex flex-col p-3 rounded-lg bg-white/5 border border-white/5 hover:border-primary/30 transition-all">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${item.severity === 'Critical' ? 'bg-destructive/20 text-destructive' : 'bg-primary/10 text-primary'}`}>
                  {item.severity === 'Critical' ? <ShieldAlert className="w-4 h-4" /> : <Info className="w-4 h-4" />}
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold tracking-tight leading-none">{item.signature || item.event_type}</p>
                    <Badge variant="outline" className={`text-[10px] h-4 py-0 ${getSeverityColor(item.severity)}`}>
                      {item.severity}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {formatTime(item.timestamp)}</span>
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
        {(!alerts || alerts.length === 0) && (
          <div className="p-12 text-center text-muted-foreground border border-dashed rounded-xl">
            No threats detected. Network is secure.
          </div>
        )}
      </div>
    </ScrollArea>
  );
}
