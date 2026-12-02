import { GenerateError, GenerateErrorType } from '../types';

/**
 * An error thrown at the place where its cause is known, so that
 * `generate` can report it with the right `type`.
 */
export class TypedError extends Error {
  constructor(readonly type: GenerateErrorType, message: string) {
    super(message);
    this.name = 'TypedError';
  }
}

/**
 * Turns a thrown value into a `GenerateError`. Anything that was not thrown
 * as a `TypedError` is unexpected and is reported as `internal`.
 */
export const toGenerateError = (error: unknown): GenerateError => {
  if (error instanceof TypedError) {
    return { type: error.type, message: error.message };
  }

  return {
    type: 'internal',
    message: error instanceof Error ? error.message : String(error),
  };
};
