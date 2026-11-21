'use client';

import React, { useState } from 'react';
import { Wind, Layers, Flower2, Flame, Sliders } from 'lucide-react';
import { CorsiRosenthalBoxSimulator } from './CorsiRosenthalBoxSimulator';
import { WindowWeatherstripGuide } from './WindowWeatherstripGuide';
import { BotanicalSettlingGuide } from './BotanicalSettlingGuide';
import { CookingExhaustProtocol } from './CookingExhaustProtocol';

export const IaqHacksLab: React.FC = () => {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [lengthM, setLengthM] = useState(5.0);
  const [widthM, setWidthM] = useState(4.0);
  const [heightM, setHeightM] = useState(2.8);

  const roomVolumeM3 = Math.round(lengthM * widthM * heightM);

  const tabs = [
    { id: 0, label: 'Corsi-Rosenthal Box', icon: <Wind className="w-4 h-4" /> },
    { id: 1, label: 'Weatherstripping', icon: <Layers className="w-4 h-4" /> },
    { id: 2, label: 'Botanical Settling', icon: <Flower2 className="w-4 h-4" /> },
    { id: 3, label: 'Cooking Protocol', icon: <Flame className="w-4 h-4" /> },
  ];

  return (
    <div className="p-4 sm:p-6 rounded-2xl border border-border bg-card space-y-5" role="region" aria-label="Interactive DIY Indoor IAQ Hacks Lab">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-foreground">Interactive DIY Indoor IAQ Hacks Lab</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Empirical, affordable physics hacks designed specifically for unsealed Indian urban housing topologies.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-muted p-2 rounded-xl text-xs font-mono">
          <Sliders className="w-4 h-4 text-primary shrink-0" />
          <span>Room: {lengthM}m × {widthM}m × {heightM}m</span>
          <span className="font-bold text-primary">({roomVolumeM3} m³)</span>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist" aria-label="IAQ Hack Categories">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              tabIndex={0}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-background border border-border text-muted-foreground hover:text-foreground hover:border-border/80'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="pt-2">
        {activeTab === 0 && <CorsiRosenthalBoxSimulator initialRoomVolumeM3={roomVolumeM3} />}
        {activeTab === 1 && <WindowWeatherstripGuide />}
        {activeTab === 2 && <BotanicalSettlingGuide />}
        {activeTab === 3 && <CookingExhaustProtocol />}
      </div>
    </div>
  );
};
