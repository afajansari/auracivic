import { NextRequest, NextResponse } from 'next/server';
import { CalculateInterventionImpactUseCase } from '@/application/use-cases/CalculateInterventionImpactUseCase';
import { CalculateInterventionImpactRequestDto } from '@/application/dtos/ImpactCalculationDto';
import { StationRegistry } from '@/infrastructure/telemetry/StationRegistry';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const body = (await req.json()) as Partial<CalculateInterventionImpactRequestDto>;
    const defaultStation = StationRegistry.getAllStations()[0];
    const baselineAqi = body.baselineAqi ?? defaultStation.typicalWinterAqi;
    const baselinePm25 = body.baselinePm25UgM3 ?? defaultStation.winterBaselinePm25;

    const requestDto: CalculateInterventionImpactRequestDto = {
      baselineAqi: Math.max(0, baselineAqi),
      baselinePm25UgM3: Math.max(0, baselinePm25),
      roomVolumeM3: body.roomVolumeM3,
      housingType: body.housingType ?? 'unsealed_masonry',
      weatherstrippingApplied: body.weatherstrippingApplied ?? false,
      purifierChoice: body.purifierChoice ?? 'none',
      indoorIncenseOrFumesPresent: body.indoorIncenseOrFumesPresent ?? false,
      transitShift: body.transitShift,
      heatingIntervention: body.heatingIntervention,
      cookingIntervention: body.cookingIntervention,
      dustMistingIntervention: body.dustMistingIntervention,
    };

    const useCase = new CalculateInterventionImpactUseCase();
    const result = useCase.execute(requestDto);

    return NextResponse.json({ success: true, data: result }, { status: 200 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to calculate impact';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
