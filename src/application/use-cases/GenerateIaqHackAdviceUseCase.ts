import { HousingEnvelope } from '../../domain/persona/types';
import { IndoorAerosolPhysics } from '../../domain/routines/IndoorAerosolPhysics';
import {
  CorsiRosenthalBillOfMaterialsDto,
  GenerateIaqHackAdviceRequestDto,
  IaqHackAdviceResultDto,
  IaqHackItemDto,
  IaqRoomMetricsDto,
} from '../dtos/IaqHackAdviceDto';
import { InvalidPersonaConfigurationError } from '../errors/InvalidPersonaConfigurationError';

export class GenerateIaqHackAdviceUseCase {
  public execute(request: GenerateIaqHackAdviceRequestDto): IaqHackAdviceResultDto {
    this.validateRequest(request);
    const metrics = this.computeRoomMetrics(request);
    const hacks = this.generateHacks(request, metrics);
    const bom = this.generateCorsiRosenthalBom();

    let alert: string | undefined;
    if (request.hasHighRiskVulnerableOccupants || request.ambientPm25UgM3 >= 300) {
      alert = 'Critical Vulnerability Warning: Indoor PM2.5 levels exceed hazardous thresholds for sensitive respiratory physiology. Deploy mechanical filtration immediately.';
    }

    return {
      metrics,
      hacks,
      corsiRosenthalBom: bom,
      vulnerabilityAlert: alert,
      generatedAt: new Date().toISOString(),
    };
  }

  private validateRequest(request: GenerateIaqHackAdviceRequestDto): void {
    if (!request.roomDimensions || request.roomDimensions.lengthMeters <= 0 || request.roomDimensions.widthMeters <= 0) {
      throw new InvalidPersonaConfigurationError('Valid positive room dimensions (length & width) are required', {
        fieldName: 'roomDimensions',
      });
    }
  }

  private computeRoomMetrics(req: GenerateIaqHackAdviceRequestDto): IaqRoomMetricsDto {
    const l = req.roomDimensions.lengthMeters;
    const w = req.roomDimensions.widthMeters;
    const h = req.roomDimensions.ceilingHeightMeters ?? 2.8;
    const floorArea = Number((l * w).toFixed(1));
    const volume = Number((floorArea * h).toFixed(1));
    const targetAch = 5.0;
    const requiredCadr = Math.round(volume * targetAch);

    const baseAer = req.housing.type === 'sealed_apartment' ? 0.5 : req.housing.type === 'cross_ventilated' ? 2.0 : 1.2;
    const baseP = req.housing.type === 'sealed_apartment' ? 0.45 : req.housing.type === 'cross_ventilated' ? 1.0 : 0.85;

    const baseEq = IndoorAerosolPhysics.calculateEquilibrium({
      outdoorPm25UgM3: req.ambientPm25UgM3,
      roomVolumeM3: volume,
      airExchangeRatePerHr: baseAer,
      penetrationFactor: baseP,
      purifierCadrM3H: req.housing.airPurifierPresent ? 250 : 0,
    });

    const postEq = IndoorAerosolPhysics.calculateEquilibrium({
      outdoorPm25UgM3: req.ambientPm25UgM3,
      roomVolumeM3: volume,
      airExchangeRatePerHr: 0.45,
      penetrationFactor: 0.35,
      purifierCadrM3H: IndoorAerosolPhysics.CORSI_ROSENTHAL_CADR_M3_H,
    });

    const delta = Math.max(0, baseEq.equilibriumIndoorPm25UgM3 - postEq.equilibriumIndoorPm25UgM3);
    const reductionPct = baseEq.equilibriumIndoorPm25UgM3 > 0
      ? Number(((delta / baseEq.equilibriumIndoorPm25UgM3) * 100).toFixed(1))
      : 0;

    return {
      floorAreaM2: floorArea,
      roomVolumeM3: volume,
      targetAirChangesPerHour: targetAch,
      requiredCadrM3H: requiredCadr,
      baselineEquilibriumIndoorPm25UgM3: baseEq.equilibriumIndoorPm25UgM3,
      postHackEquilibriumIndoorPm25UgM3: postEq.equilibriumIndoorPm25UgM3,
      totalIndoorPm25ReductionPct: reductionPct,
    };
  }

  private generateHacks(req: GenerateIaqHackAdviceRequestDto, metrics: IaqRoomMetricsDto): IaqHackItemDto[] {
    const isUrgent = req.ambientPm25UgM3 > 250 || Boolean(req.hasHighRiskVulnerableOccupants);
    return [
      this.buildCorsiRosenthalHack(isUrgent),
      this.buildWeatherstrippingHack(req.housing),
      this.buildBotanicalSettlingHack(),
      this.buildCookingExhaustHack(req.housing),
    ];
  }

  private buildCorsiRosenthalHack(isUrgent: boolean): IaqHackItemDto {
    return {
      id: 'hack-cr-box',
      title: 'DIY Corsi-Rosenthal Box Air Purifier',
      category: 'filtration',
      actionUrgency: isUrgent ? 'immediate' : 'recommended',
      estimatedCostInr: 3600,
      difficulty: 'moderate',
      diyTimeMinutes: 30,
      expectedPm25ReductionPct: 88,
      cadrDeliveredM3H: IndoorAerosolPhysics.CORSI_ROSENTHAL_CADR_M3_H,
      materialsNeeded: ['4x MERV-13 Pleated Filters (20"x20")', '1x 20-inch Box Fan or High-CFM Exhaust Fan', 'Duct Tape', 'Cardboard Shroud'],
      executionSteps: [
        'Tape the 4 MERV-13 filters into a square cube with inward airflow arrows.',
        'Seal the bottom with a 20"x20" cardboard base using duct tape.',
        'Mount the 20" fan blowing upward on the top rim.',
        'Cut a circular cardboard shroud (14" aperture) and tape over the fan face to eliminate vortex reverse flow.',
      ],
      scientificPhysicsRationale: 'Quadruples filter media surface area to minimize static pressure drop, yielding 480 m³/h CADR with >90% capture efficiency for sub-micron particulates.',
    };
  }

  private buildWeatherstrippingHack(housing: HousingEnvelope): IaqHackItemDto {
    return {
      id: 'hack-epdm-sealing',
      title: 'EPDM Closed-Cell Foam Window & Door Sweep Sealing',
      category: 'sealing',
      actionUrgency: housing.weatherstrippingPresent ? 'preventive' : 'immediate',
      estimatedCostInr: 450,
      difficulty: 'easy',
      diyTimeMinutes: 20,
      expectedPm25ReductionPct: 45,
      cadrDeliveredM3H: 0,
      materialsNeeded: ['10m Self-Adhesive D-Profile EPDM Foam Strips', 'Silicone Bottom Door Sweep', 'Rubbing Alcohol'],
      executionSteps: [
        'Clean window sash channels and door contact edges with rubbing alcohol.',
        'Measure and compress EPDM foam weatherstrip along interior closing jambs.',
        'Adhere flexible silicone door sweep to bottom of main entrance door to eliminate under-door drafts.',
      ],
      scientificPhysicsRationale: 'Reduces uncontrolled air infiltration from 1.2 to 0.45 ACH and lowers particulate penetration factor from 0.85 to 0.35.',
    };
  }

  private buildBotanicalSettlingHack(): IaqHackItemDto {
    return {
      id: 'hack-botanical-settling',
      title: 'Botanical Boundary-Layer Humidification & Particulate Settling',
      category: 'botanical',
      actionUrgency: 'preventive',
      estimatedCostInr: 750,
      difficulty: 'easy',
      diyTimeMinutes: 15,
      expectedPm25ReductionPct: 15,
      cadrDeliveredM3H: 0,
      materialsNeeded: ['2x Potted Areca Palm or Sansevieria (Snake Plant)', 'Microfiber Leaf Cleaning Cloth'],
      executionSteps: [
        'Position potted plants in indirect daylight within living or sleeping areas.',
        'Wipe foliage weekly with damp cloth to clear accumulated particulate matter and open stomata.',
        'Maintain soil moisture without waterlogging to avoid mold sporulation.',
      ],
      scientificPhysicsRationale: 'Stabilizes indoor relative humidity at 45–55%, accelerating gravitational settling of hygroscopic aerosols while soothing respiratory mucosa.',
    };
  }

  private buildCookingExhaustHack(housing: HousingEnvelope): IaqHackItemDto {
    const isGas = housing.cookingFuelType === 'lpg_gas' || housing.cookingFuelType === 'biomass_chulha';
    return {
      id: 'hack-kitchen-exhaust',
      title: 'Kitchen Pressure-Decoupled Fume Exhaust Protocol',
      category: 'cooking_exhaust',
      actionUrgency: isGas ? 'immediate' : 'recommended',
      estimatedCostInr: 0,
      difficulty: 'easy',
      diyTimeMinutes: 5,
      expectedPm25ReductionPct: 60,
      cadrDeliveredM3H: 0,
      materialsNeeded: ['Exhaust Chimney / Fan', 'Service Balcony Window', 'Interior Kitchen Door'],
      executionSteps: [
        'Turn on kitchen exhaust on high speed 2 minutes before igniting cooking burners.',
        'Close interior kitchen doors leading into living/sleeping quarters.',
        'Crack open the service balcony window 2 inches to introduce dedicated make-up air and prevent back-drafting into bedrooms.',
        'Keep exhaust running for 15 minutes after cooking completes.',
      ],
      scientificPhysicsRationale: 'Creates localized negative zone pressure in kitchen, purging ultrafine combustion aerosols (>1,000 µg/min) directly outdoors before dispersion.',
    };
  }

  private generateCorsiRosenthalBom(): CorsiRosenthalBillOfMaterialsDto {
    return {
      boxFanSpec: '20-inch 3-Speed Axial Box Fan (or 50W Industrial Exhaust Fan)',
      mervFilterSpec: '4x MERV-13 (or F7 equivalent) Pleated HVAC Filters (20" x 20" x 1")',
      filterQuantity: 4,
      tapeAndShroudSpec: 'Heavy-duty duct tape + corrugated cardboard shroud with 14" circular cut-out',
      estimatedTotalCostInr: 3600,
      cadrYieldM3H: IndoorAerosolPhysics.CORSI_ROSENTHAL_CADR_M3_H,
    };
  }
}
