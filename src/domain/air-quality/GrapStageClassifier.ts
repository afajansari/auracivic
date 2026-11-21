import { GrapEmergencyRule, GrapStageType } from './types';

export class GrapStageClassifier {
  public static readonly RULES: Record<GrapStageType, GrapEmergencyRule> = {
    NONE: {
      stage: 'NONE',
      title: 'Normal Air Quality Management',
      triggerAqiMin: 0,
      triggerAqiMax: 200,
      vehicularRestrictions: ['Enforce routine PUC certification and anti-idling at red lights.'],
      industrialDirectives: ['Standard industrial emission compliance monitors active.'],
      civicAndSchoolDirectives: ['Standard outdoor school activities and sports permitted.'],
      citizenActionDirectives: ['Maintain vehicle tuning and avoid single-occupancy driving.'],
    },
    STAGE_I: {
      stage: 'STAGE_I',
      title: 'Stage I — Poor Air Quality (AQI 201–300)',
      triggerAqiMin: 201,
      triggerAqiMax: 300,
      vehicularRestrictions: [
        'Strict anti-idling enforcement at traffic junctions and fuel stations.',
        'Intensified mechanized road sweeping and water sprinkling.',
      ],
      industrialDirectives: [
        'Strict dust control protocols at construction & demolition (C&D) sites > 500 sq.m.',
        'Closure of non-compliant industrial units operating on unapproved fuels.',
      ],
      civicAndSchoolDirectives: [
        'Municipal ban on open burning of municipal solid waste, biomass, and leaves.',
        'Continuous water spraying on unpaved roads and silt-prone corridors.',
      ],
      citizenActionDirectives: [
        'Keep vehicle tires properly inflated.',
        'Report open waste burning and construction dust via the 311 Green Delhi App.',
      ],
    },
    STAGE_II: {
      stage: 'STAGE_II',
      title: 'Stage II — Very Poor Air Quality (AQI 301–400)',
      triggerAqiMin: 301,
      triggerAqiMax: 400,
      vehicularRestrictions: [
        'Differential parking fee surcharges implemented to discourage private vehicular trips.',
        'DMRC Metro and DTC buses increase operational frequency to absorb commuter shift.',
      ],
      industrialDirectives: [
        'Complete BAN on operation of Diesel Generator (DG) sets across commercial and residential sectors (except hospitals and essential emergency services).',
        'Daily dust suppression water misting at all designated pollution hotspots.',
      ],
      civicAndSchoolDirectives: [
        'Resident Welfare Associations (RWAs) mandated to provide electric room heaters to night guards and security staff to eliminate biomass warming fires.',
        'Synchronized traffic signal phasing to reduce idle queue emissions.',
      ],
      citizenActionDirectives: [
        'Shift daily commutes to Delhi Metro or public bus transit.',
        'Avoid morning jogging/exertion outdoors before 09:30 AM.',
        'Replace domestic air filters and seal drafty window gaps.',
      ],
    },
    STAGE_III: {
      stage: 'STAGE_III',
      title: 'Stage III — Severe Air Quality (AQI 401–450)',
      triggerAqiMin: 401,
      triggerAqiMax: 450,
      vehicularRestrictions: [
        'Strict statutory BAN on plying of BS-III Petrol and BS-IV Diesel 4-wheeler private passenger cars across NCT Delhi and NCR border districts.',
        'Interstate private diesel buses banned from entering NCT Delhi (except EV, CNG, and BS-VI diesel).',
      ],
      industrialDirectives: [
        'Complete and immediate SHUTDOWN of all non-essential Construction & Demolition (C&D) activities (earth excavation, piling, concrete batching, demolition).',
        'Closure of all stone crushers, mining quarries, and brick kilns in NCR.',
      ],
      civicAndSchoolDirectives: [
        'Physical classes for primary school children (Nursery through Class V) suspended; mandatory transition to online classes.',
        'High-pressure water cannon misting deployed at top 17 CAAQMS hotspot zones.',
      ],
      citizenActionDirectives: [
        'Wear N95/FFP2 certified respirators for any unavoidable outdoor exposure.',
        'Run indoor HEPA / DIY Corsi-Rosenthal filtration continuously.',
        'High-vulnerability individuals (infants, asthmatics, seniors) must strictly remain indoors.',
      ],
    },
    STAGE_IV: {
      stage: 'STAGE_IV',
      title: 'Stage IV — Severe+ Emergency (AQI > 450)',
      triggerAqiMin: 451,
      triggerAqiMax: 9999,
      vehicularRestrictions: [
        'BAN on entry of non-essential commercial diesel trucks into Delhi (except LNG/CNG/Electric and essential food/medicine carriers).',
        'BAN on Delhi-registered BS-IV and older Heavy Goods Vehicles (HGVs) and Medium Goods Vehicles (MGVs).',
        'State Governments consider emergency Odd-Even private car rationing.',
      ],
      industrialDirectives: [
        'Complete shutdown of all industrial operations in NCR that do not run on approved clean fuels (PNG, biomass pellets, electricity).',
        'Suspension of all linear public infrastructure works (highways, flyovers, power transmission lines).',
      ],
      civicAndSchoolDirectives: [
        'Physical classes discontinued for ALL school grades (Classes VI through IX and Class XI); shifted entirely online.',
        'Mandatory 50% Work-From-Home (WFH) for public sector and private corporate offices in NCR.',
      ],
      citizenActionDirectives: [
        'Total outdoor activity curfew for vulnerable citizens.',
        'Run Corsi-Rosenthal boxes or high-CADR air purifiers on maximum speed in sealed rooms.',
        'Seal all exterior door sweeps and exhaust vents.',
      ],
    },
  };

  public static classifyStage(aqi: number): GrapEmergencyRule {
    const val = Math.max(0, aqi);
    if (val > 450) {
      return this.RULES.STAGE_IV;
    }
    if (val >= 401) {
      return this.RULES.STAGE_III;
    }
    if (val >= 301) {
      return this.RULES.STAGE_II;
    }
    if (val >= 201) {
      return this.RULES.STAGE_I;
    }
    return this.RULES.NONE;
  }

  public static isSchoolClosureMandated(aqi: number): {
    closureRequired: boolean;
    gradesAffected: string;
  } {
    if (aqi > 450) {
      return {
        closureRequired: true,
        gradesAffected: 'All classes up to Grade IX and Grade XI (shifted online)',
      };
    }
    if (aqi >= 401) {
      return {
        closureRequired: true,
        gradesAffected: 'Primary classes Nursery through Grade V (shifted online)',
      };
    }
    return {
      closureRequired: false,
      gradesAffected: 'None (Physical classes permitted with restricted outdoor assemblies)',
    };
  }

  public static isDieselCarBanned(aqi: number, vehicleStandard: 'BS-III' | 'BS-IV' | 'BS-VI'): boolean {
    if (aqi >= 401) {
      if (vehicleStandard === 'BS-III' || vehicleStandard === 'BS-IV') {
        return true;
      }
    }
    return false;
  }
}
