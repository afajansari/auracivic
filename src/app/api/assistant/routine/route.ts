import { NextRequest, NextResponse } from 'next/server';
import { OptimizeDailyRoutineUseCase } from '@/application/use-cases/OptimizeDailyRoutineUseCase';
import { OptimizeDailyRoutineRequestDto } from '@/application/dtos/RoutineOptimizationDto';
import { InvalidPersonaConfigurationError } from '@/application/errors/InvalidPersonaConfigurationError';
import { LiveTelemetryAdapter } from '@/infrastructure/telemetry/LiveTelemetryAdapter';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function resolveBasePm25(providedPm25?: number, preferredStationId?: string): Promise<number> {
  if (providedPm25 !== undefined && providedPm25 !== null && !isNaN(providedPm25)) {
    return providedPm25;
  }
  const stationId = preferredStationId || 'DL-DPCC-001';
  const telemetryAdapter = new LiveTelemetryAdapter();
  const reading = await telemetryAdapter.getStationTelemetry(stationId);
  return reading.pollutants.pm25;
}

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const body = (await req.json()) as Partial<OptimizeDailyRoutineRequestDto>;

    if (!body.familyProfile) {
      return NextResponse.json({ success: false, error: 'familyProfile is required' }, { status: 400 });
    }

    const basePm25 = await resolveBasePm25(body.basePm25, body.familyProfile.preferredStationId);
    const useCase = new OptimizeDailyRoutineUseCase();
    const result = useCase.execute({
      familyProfile: body.familyProfile,
      basePm25,
      diurnalProfile: body.diurnalProfile,
      plannedActivities: body.plannedActivities,
    });

    return NextResponse.json({ success: true, data: result }, { status: 200 });
  } catch (err: unknown) {
    if (err instanceof InvalidPersonaConfigurationError) {
      return NextResponse.json(
        { success: false, error: err.message, fieldName: err.fieldName, validationIssues: err.validationIssues },
        { status: 422 }
      );
    }
    const message = err instanceof Error ? err.message : 'Failed to optimize routine';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
