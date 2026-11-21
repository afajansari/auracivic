'use client';

import React from 'react';
import { DiurnalInversionModel } from '@/domain/air-quality/DiurnalInversionModel';
import { Sun, AlertTriangle } from 'lucide-react';

interface DiurnalCurveGraphProps {
  selectedHour: number;
  onSelectHour: (hour: number) => void;
  baselinePm25?: number;
}

const WIDTH = 680;
const HEIGHT = 200;
const PADDING = { top: 25, right: 30, bottom: 35, left: 45 };
const PLOT_WIDTH = WIDTH - PADDING.left - PADDING.right;
const PLOT_HEIGHT = HEIGHT - PADDING.top - PADDING.bottom;

export const DiurnalCurveGraph: React.FC<DiurnalCurveGraphProps> = ({
  selectedHour,
  onSelectHour,
  baselinePm25 = 380,
}) => {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const data = hours.map((h) => {
    const pt = DiurnalInversionModel.calculateDiurnalPoint(h);
    const pm25 = Math.round(baselinePm25 * pt.scalingFactor);
    return { hour: h, mixingHeight: pt.mixingHeightMeters, pm25 };
  });

  const maxPm25 = Math.max(...data.map((d) => d.pm25), 600);
  const minPm25 = 100;
  const maxH = 1500;

  const getX = (h: number) => PADDING.left + (h / 23) * PLOT_WIDTH;
  const getYPm25 = (pm: number) => PADDING.top + (1 - (pm - minPm25) / (maxPm25 - minPm25)) * PLOT_HEIGHT;
  const getYHeight = (h: number) => PADDING.top + (1 - h / maxH) * PLOT_HEIGHT;

  const pm25Path = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(d.hour)} ${getYPm25(d.pm25)}`).join(' ');
  const heightPath = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(d.hour)} ${getYHeight(d.mixingHeight)}`).join(' ');

  const morningX1 = getX(5.5);
  const morningWidth = getX(9.5) - morningX1;
  const aerationX1 = getX(12.0);
  const aerationWidth = getX(15.5) - aerationX1;

  const isMorningDanger = selectedHour >= 6 && selectedHour <= 9;
  const isAerationGolden = selectedHour >= 12 && selectedHour <= 15;

  return (
    <div className="p-4 rounded-xl border border-border bg-card space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            24-Hour Diurnal Dynamics: Inversion Lid vs Particulate Trapping
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Click any hour to inspect microenvironmental mixing height and concentrations.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5 text-rose-500">
            <span className="w-2.5 h-0.5 bg-rose-500 inline-block" />
            <span>Ambient PM2.5 (µg/m³)</span>
          </div>
          <div className="flex items-center gap-1.5 text-teal-400">
            <span className="w-2.5 h-0.5 bg-teal-400 inline-block" />
            <span>Boundary Layer H_mix (m)</span>
          </div>
        </div>
      </div>

      <div className="relative overflow-x-auto">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="w-full h-auto min-w-[500px]"
          role="img"
          aria-label="Diurnal curve chart comparing PM2.5 and boundary layer mixing height"
        >
          {/* Danger Window Shading */}
          <rect x={morningX1} y={PADDING.top} width={morningWidth} height={PLOT_HEIGHT} className="fill-red-500/10" />
          {/* Golden Window Shading */}
          <rect x={aerationX1} y={PADDING.top} width={aerationWidth} height={PLOT_HEIGHT} className="fill-emerald-500/10" />

          {/* Curves */}
          <path d={heightPath} fill="none" stroke="#2dd4bf" strokeWidth="2.5" strokeDasharray="4 2" />
          <path d={pm25Path} fill="none" stroke="#f43f5e" strokeWidth="2.5" />

          {/* Interactive hour columns & selection indicator */}
          <line
            x1={getX(selectedHour)}
            y1={PADDING.top}
            x2={getX(selectedHour)}
            y2={PADDING.top + PLOT_HEIGHT}
            stroke="hsl(var(--primary))"
            strokeWidth="2.5"
          />

          {data.map((d) => (
            <rect
              key={d.hour}
              x={getX(d.hour) - 10}
              y={PADDING.top}
              width={20}
              height={PLOT_HEIGHT}
              className="fill-transparent hover:fill-primary/20 cursor-pointer"
              tabIndex={0}
              role="button"
              aria-label={`Select hour ${d.hour}:00`}
              onClick={() => onSelectHour(d.hour)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectHour(d.hour);
                }
              }}
            />
          ))}

          {hours.filter((h) => h % 3 === 0).map((h) => (
            <text key={h} x={getX(h)} y={HEIGHT - 10} textAnchor="middle" className="text-[10px] font-mono fill-muted-foreground select-none">
              {h.toString().padStart(2, '0')}:00
            </text>
          ))}
        </svg>
      </div>

      {isMorningDanger && (
        <div className="p-2.5 rounded-lg border border-red-500/30 bg-red-500/10 flex items-center gap-2 text-xs text-red-500 font-medium">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>⚠️ Morning Inversion Trap Active (06:00–09:30 IST): Boundary layer &lt; 150m. Strictly avoid outdoor exercise.</span>
        </div>
      )}

      {isAerationGolden && (
        <div className="p-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 flex items-center gap-2 text-xs text-emerald-500 font-medium">
          <Sun className="w-4 h-4 shrink-0" />
          <span>🟢 Solar Convective Golden Aeration Window (12:30–15:30 IST): H_mix peaks at 1,400m. Ideal window for ventilation.</span>
        </div>
      )}
    </div>
  );
};
