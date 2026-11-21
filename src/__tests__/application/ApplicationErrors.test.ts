import { describe, expect, it } from 'vitest';
import {
  AiGenerationTimeoutError,
  InvalidPersonaConfigurationError,
  TelemetryFetchError,
} from '../../application/errors';

describe('Application Custom Errors', () => {
  it('correctly instantiates TelemetryFetchError with status and station', () => {
    const err = new TelemetryFetchError('Failed to fetch Open-Meteo', {
      stationId: 'DL-01',
      statusCode: 503,
    });

    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(TelemetryFetchError);
    expect(err.name).toBe('TelemetryFetchError');
    expect(err.stationId).toBe('DL-01');
    expect(err.statusCode).toBe(503);
    expect(err.timestamp).toBeInstanceOf(Date);
  });

  it('correctly instantiates AiGenerationTimeoutError with timeout tracking', () => {
    const err = new AiGenerationTimeoutError('Model generation timed out', 15000, 'chat_stream');

    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(AiGenerationTimeoutError);
    expect(err.name).toBe('AiGenerationTimeoutError');
    expect(err.timeoutMs).toBe(15000);
    expect(err.operation).toBe('chat_stream');
  });

  it('correctly instantiates InvalidPersonaConfigurationError with field issues', () => {
    const err = new InvalidPersonaConfigurationError('Profile missing members', {
      fieldName: 'members',
      validationIssues: ['members array empty', 'at least 1 member required'],
    });

    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(InvalidPersonaConfigurationError);
    expect(err.name).toBe('InvalidPersonaConfigurationError');
    expect(err.fieldName).toBe('members');
    expect(err.validationIssues).toHaveLength(2);
  });
});
