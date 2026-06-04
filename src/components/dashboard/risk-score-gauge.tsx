
"use client";

import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Label } from 'recharts';

export function RiskScoreGauge({ score }: { score: number }) {
  const data = [
    { value: score },
    { value: 100 - score },
  ];

  const getColor = (val: number) => {
    if (val < 30) return '#10b981';
    if (val < 70) return '#f59e0b';
    return '#ef4444';
  };

  const getCategory = (val: number) => {
    if (val < 30) return 'LOW';
    if (val < 70) return 'ELEVATED';
    return 'CRITICAL';
  };

  return (
    <div className="relative w-full h-[200px] flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            startAngle={180}
            endAngle={0}
            paddingAngle={0}
            dataKey="value"
            stroke="none"
          >
            <Cell fill={getColor(score)} className="drop-shadow-[0_0_8px_rgba(0,163,255,0.5)]" />
            <Cell fill="rgba(255,255,255,0.05)" />
            <Label
              value={`${score}`}
              position="center"
              content={({ viewBox }) => {
                const { cx, cy } = viewBox as any;
                return (
                  <g>
                    <text
                      x={cx}
                      y={cy - 10}
                      className="fill-foreground font-headline text-3xl font-bold"
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      {score}
                    </text>
                    <text
                      x={cx}
                      y={cy + 15}
                      className="fill-muted-foreground text-xs font-medium tracking-widest"
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      {getCategory(score)}
                    </text>
                  </g>
                );
              }}
            />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
