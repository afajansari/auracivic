'use client';

import React, { useState } from 'react';
import { Users, Wrench, Shield, Bot, Sparkles } from 'lucide-react';
import { FamilyProfileModal } from '@/presentation/components/wizard/FamilyProfileModal';
import { IaqHacksLab } from '@/presentation/components/iaq-lab/IaqHacksLab';
import { GrapPolicySimulator } from '@/presentation/components/sandbox/GrapPolicySimulator';
import { DrVayuAssistantPanel } from '@/presentation/components/chatbot/DrVayuAssistantPanel';
import { useRootStore } from '@/presentation/stores';

export const CivicToolsetTabs: React.FC = () => {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [wizardOpen, setWizardOpen] = useState(false);
  const userProfile = useRootStore((s) => s.profile);

  const tabs = [
    { id: 0, label: 'Family Profile Wizard', icon: <Users className="w-4 h-4" /> },
    { id: 1, label: 'DIY Indoor IAQ Hacks Lab', icon: <Wrench className="w-4 h-4" /> },
    { id: 2, label: 'Community Policy Sandbox', icon: <Shield className="w-4 h-4" /> },
    { id: 3, label: 'Dr. Vayu GenAI Assistant', icon: <Bot className="w-4 h-4" /> },
  ];

  return (
    <section aria-label="Civic Action Toolset" className="space-y-4">
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-border" role="tablist">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              tabIndex={0}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-card text-muted-foreground hover:text-foreground hover:bg-muted/60'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="pt-2">
        {activeTab === 0 && (
          <div className="p-6 rounded-2xl border border-border bg-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-foreground">Personalized Family Air Profile</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Configure vulnerability demographics, housing envelope, and daily commute habits.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setWizardOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Open 4-Step Profile Wizard</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-4 rounded-xl border border-border/80 bg-background space-y-1">
                <span className="text-xs text-muted-foreground">Active Household</span>
                <p className="text-sm font-bold text-foreground">{userProfile.familyName || 'Delhi Resident Family'}</p>
                <span className="text-[11px] font-mono text-primary">{userProfile.members.length} Registered Members</span>
              </div>
              <div className="p-4 rounded-xl border border-border/80 bg-background space-y-1">
                <span className="text-xs text-muted-foreground">Housing Topology</span>
                <p className="text-sm font-bold text-foreground capitalize">{userProfile.housing.type.replace('_', ' ')}</p>
                <span className="text-[11px] font-mono text-muted-foreground">Purifier: {userProfile.housing.airPurifierPresent ? 'Active' : 'None'}</span>
              </div>
              <div className="p-4 rounded-xl border border-border/80 bg-background space-y-1">
                <span className="text-xs text-muted-foreground">Commute Mode</span>
                <p className="text-sm font-bold text-foreground capitalize">{userProfile.commute.mode.replace('_', ' ')}</p>
                <span className="text-[11px] font-mono text-muted-foreground">{userProfile.commute.dailyDistanceKm} km/day</span>
              </div>
            </div>

            <FamilyProfileModal isOpen={wizardOpen} onClose={() => setWizardOpen(false)} />
          </div>
        )}

        {activeTab === 1 && <IaqHacksLab />}
        {activeTab === 2 && <GrapPolicySimulator />}
        {activeTab === 3 && <DrVayuAssistantPanel />}
      </div>
    </section>
  );
};
