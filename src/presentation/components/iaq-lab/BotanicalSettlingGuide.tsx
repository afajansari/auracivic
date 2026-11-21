'use client';

import React from 'react';
import { Flower2, Droplets, Sparkles, Check } from 'lucide-react';

const BOTANICAL_PLANTS = [
  {
    name: 'Sansevieria (Snake Plant)',
    foliage: 'Crassulacean Acid Metabolism (CAM)',
    effect: 'Nocturnal CO2 assimilation & transpirational moisture',
    density: '2-3 plants per 100 sq ft',
  },
  {
    name: 'Areca Palm (Chrysalidocarpus)',
    foliage: 'High Transpiration Surface Area',
    effect: 'Releases up to 1 liter of moisture per 24 hours, stabilizing RH',
    density: '1 large specimen per living room',
  },
  {
    name: 'Spider Plant (Chlorophytum)',
    foliage: 'High Stomatal Density',
    effect: 'Foliar surface electrostatic interception of sub-micron particulates',
    density: '2 hanging pots near airflow corridors',
  },
];

export const BotanicalSettlingGuide: React.FC = () => {
  return (
    <div className="p-4 sm:p-5 rounded-xl border border-border bg-card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <Flower2 className="w-5 h-5 text-emerald-500" />
            <span>Botanical Settling & Ultrasonic Misting Coalescence</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            NASA clean air flora paired with ultrasonic micro-droplet coalescence accelerates dry deposition.
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs text-muted-foreground">RH Target:</span>
          <div className="text-lg font-bold font-mono text-emerald-500">45% – 55%</div>
        </div>
      </div>

      <div className="p-3.5 rounded-lg border border-border bg-background space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Droplets className="w-4 h-4 text-teal-400" />
          <span>Aerosol Physics: Stokes Gravitational Coalescence</span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          In dry Delhi winter air (RH &lt; 30%), fine particulates (0.3–1.0 µm) have settling velocities of only
          ~0.003 cm/s. Ultrasonic micro-droplets (1–5 µm) collide and coalesce with airborne aerosol nuclei, increasing
          their effective diameter and accelerating terminal settling velocity proportionally to the square of the
          diameter (<span className="font-mono text-primary font-bold">v_s ∝ d_p²</span>).
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {BOTANICAL_PLANTS.map((plant) => (
          <div key={plant.name} className="p-3 rounded-lg border border-border bg-background space-y-1.5">
            <div className="text-xs font-semibold text-foreground">{plant.name}</div>
            <div className="text-[11px] font-mono text-emerald-500">{plant.foliage}</div>
            <p className="text-xs text-muted-foreground leading-relaxed">{plant.effect}</p>
            <div className="text-[11px] text-muted-foreground pt-1 border-t border-border/40 font-medium">
              Density: {plant.density}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 rounded-lg border border-border bg-muted/40 text-xs text-muted-foreground flex items-start gap-2">
        <Sparkles className="w-4 h-4 text-primary shrink-0 mt-0.5" />
        <span>
          Care Directive: Wipe plant leaves with a damp microfiber cloth every 7 days to remove accumulated dust cake
          and maintain stomatal respiratory conductance.
        </span>
      </div>
    </div>
  );
};
