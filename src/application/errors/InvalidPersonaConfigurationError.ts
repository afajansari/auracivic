export interface InvalidPersonaOptions {
  fieldName?: string;
  validationIssues?: string[];
}

export class InvalidPersonaConfigurationError extends Error {
  public override readonly name = 'InvalidPersonaConfigurationError';
  public readonly fieldName?: string;
  public readonly validationIssues: string[];
  public readonly timestamp: Date;

  constructor(message: string, options?: InvalidPersonaOptions) {
    super(message);
    this.fieldName = options?.fieldName;
    this.validationIssues = options?.validationIssues ?? [message];
    this.timestamp = new Date();
    Object.setPrototypeOf(this, InvalidPersonaConfigurationError.prototype);
  }
}
