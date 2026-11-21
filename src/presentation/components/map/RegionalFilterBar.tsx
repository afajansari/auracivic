import React from 'react';

export type RegionalFilterCategory =
  | 'All NCR'
  | 'North Delhi'
  | 'South Delhi'
  | 'East Delhi'
  | 'West Delhi'
  | 'Central Delhi'
  | 'Industrial Corridors';

export interface RegionalFilterBarProps {
  activeFilter: RegionalFilterCategory;
  onFilterChange: (filter: RegionalFilterCategory) => void;
}

export const REGIONAL_FILTERS: readonly RegionalFilterCategory[] = [
  'All NCR',
  'North Delhi',
  'South Delhi',
  'East Delhi',
  'West Delhi',
  'Central Delhi',
  'Industrial Corridors',
] as const;

export const RegionalFilterBar: React.FC<RegionalFilterBarProps> = ({
  activeFilter,
  onFilterChange,
}) => {
  return (
    <div
      role="toolbar"
      aria-label="Regional filter chips for Delhi NCR monitoring stations"
      className="flex flex-wrap items-center gap-2 p-2 bg-card/60 backdrop-blur-md rounded-xl border border-border"
    >
      {REGIONAL_FILTERS.map((filter) => {
        const isSelected = activeFilter === filter;
        return (
          <button
            key={filter}
            type="button"
            role="button"
            aria-pressed={isSelected}
            onClick={() => onFilterChange(filter)}
            className={`min-h-[44px] px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all duration-150 select-none flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
              isSelected
                ? 'bg-primary text-primary-foreground font-semibold shadow-md'
                : 'bg-secondary/60 text-secondary-foreground hover:bg-secondary'
            }`}
          >
            {filter}
          </button>
        );
      })}
    </div>
  );
};
