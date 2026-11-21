export interface TelemetryFetchErrorOptions {
  stationId?: string;
  statusCode?: number;
  cause?: unknown;
}

export class TelemetryFetchError extends Error {
  public override readonly name = 'TelemetryFetchError';
  public readonly stationId?: string;
  public readonly statusCode?: number;
  public readonly timestamp: Date;

  constructor(message: string, options?: TelemetryFetchErrorOptions) {
    super(message);
    this.stationId = options?.stationId;
    this.statusCode = options?.statusCode;
    this.cause = options?.cause;
    this.timestamp = new Date();
    Object.setPrototypeOf(this, TelemetryFetchError.prototype);
  }
}
