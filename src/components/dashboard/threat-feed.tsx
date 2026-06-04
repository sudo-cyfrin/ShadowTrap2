
"use client";

import React from 'react';
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShieldAlert, Info, ShieldCheck, Clock } from "lucide-react";

const FEED_DATA = [
  { id: 1, time: '14:22:01', source: 'Suricata IDS', event: 'Suspicious HTTP Request', severity: 'High', status: 'Blocked' },
  { id: 2, time: '14:21:45', source: 'Sysmon', event: 'Process Creation: powershell.exe', severity: 'Medium', status: 'Logged' },
  { id: 3, time: '14:20:12', source: 'Honeypot-SSH', event: 'Failed Auth Attempt', severity: 'Low', status: 'Captured' },
  { id: 4, time: '14:18:55', source: 'Firewall-01', event: 'Port Scan Detected', severity: 'Medium', status: 'Mitigated' },
  { id: 5, time: '14:15:30', source: 'CrowdStrike', event: 'Credential Access Attempt', severity: 'Critical', status: 'Quarantined' },
  { id: 6, time: '14:12:10', source: 'Windows Events', event: 'Logon Failure (4625)', severity: 'Low', status: 'Logged' },
  { id: 7, time: '14:10:05', source: 'Sysmon', event: 'Registry Modification', severity: 'Medium', status: 'Investigating' },
];

export function ThreatFeed() {
  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'text-destructive border-destructive/50 bg-destructive/10';
      case 'high': return 'text-orange-500 border-orange-500/50 bg-orange-500/10';
      case 'medium': return 'text-yellow-500 border-yellow-500/50 bg-yellow-500/10';
      case 'low': return 'text-blue-500 border-blue-500/50 bg-blue-500/10';
      default: return 'text-muted-foreground border-muted/50 bg-muted/10';
    }
  };

  return (
    <ScrollArea className="h-[300px] pr-4">
      <div className="space-y-3">
        {FEED_DATA.map((item) => (
          <div key={item.id} className="group flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:border-primary/30 transition-all">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-full ${item.severity === 'Critical' ? 'bg-destructive/20 text-destructive' : 'bg-primary/10 text-primary'}`}>
                {item.severity === 'Critical' ? <ShieldAlert className="w-4 h-4" /> : <Info className="w-4 h-4" />}
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold tracking-tight leading-none">{item.event}</p>
                  <Badge variant="outline" className={`text-[10px] h-4 py-0 ${getSeverityColor(item.severity)}`}>
                    {item.severity}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {item.time}</span>
                  <span>•</span>
                  <span>{item.source}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <Badge variant="secondary" className="text-[10px] bg-white/5 font-code">
                {item.status}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
