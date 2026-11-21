export class AiGenerationTimeoutError extends Error {
  public override readonly name = 'AiGenerationTimeoutError';
  public readonly timeoutMs: number;
  public readonly operation: string;
  public readonly timestamp: Date;

  constructor(message: string, timeoutMs: number, operation = 'llm_generation') {
    super(message);
    this.timeoutMs = timeoutMs;
    this.operation = operation;
    this.timestamp = new Date();
    Object.setPrototypeOf(this, AiGenerationTimeoutError.prototype);
  }
}
