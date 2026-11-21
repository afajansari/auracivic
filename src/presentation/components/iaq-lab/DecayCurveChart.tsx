'use client';

import React from 'react';

interface DecayCurveChartProps {
  initialPm25: number;
  equilibriumPm25: number;
  totalRemovalRate: number; // ACH per hour
}

export const DecayCurveChart: React.FC<DecayCurveChartProps> = ({
  initialPm25,
  equilibriumPm25,
  totalRemovalRate,
}) => {
  const pointsCount = 13; // every 5 mins from 0 to 60 mins
  const points = Array.from({ length: pointsCount }, (_, i) => {
    const tHours = (i * 5) / 60;
    const pm =
      equilibriumPm25 + (initialPm25 - equilibriumPm25) * Math.exp(-totalRemovalRate * tHours);
    return { mins: i * 5, pm: Math.round(pm) };
  });

  const width = 340;
  const height = 110;
  const padding = { top: 12, right: 15, bottom: 20, left: 35 };
  const plotW = width - padding.left - padding.right;
  const plotH = height - padding.top - padding.bottom;

  const maxVal = Math.max(initialPm25, 200);
  const minVal = 0;

  const getX = (mins: number) => padding.left + (mins / 60) * plotW;
  const getY = (pm: number) => padding.top + (1 - (pm - minVal) / (maxVal - minVal)) * plotH;

  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(p.mins)} ${getY(p.pm)}`)
    .join(' ');

  return (
    <div className="bg-background/80 p-2.5 rounded-lg border border-border">
      <div className="flex justify-between items-center text-[11px] font-mono text-muted-foreground mb-1">
        <span>60-Min PM2.5 Decay Curve</span>
        <span className="text-emerald-500 font-bold">{points[points.length - 1].pm} µg/m³ @ 60m</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        role="img"
        aria-label="Exponential particulate clearance decay chart"
      >
        <path d={pathD} fill="none" stroke="#10b981" strokeWidth="2" />
        {points
          .filter((_, i) => i % 3 === 0)
          .map((p) => (
            <g key={p.mins}>
              <circle cx={getX(p.mins)} cy={getY(p.pm)} r="3" fill="#10b981" />
              <text
                x={getX(p.mins)}
                y={height - 4}
                textAnchor="middle"
                className="text-[9px] font-mono fill-muted-foreground"
              >
                {p.mins}m
              </text>
            </g>
          ))}
      </svg>
    </div>
  );
};
