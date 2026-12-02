import { transform } from '../transform';
import { getSettings } from '../settings';
import { ValueType } from '../types';
import { TypedError } from './errors';
import { getNoDataMessage } from './helpers';

const parse = (data: ValueType): ValueType => {
  if (typeof data !== 'string') return data;

  try {
    return JSON.parse(data);
  } catch (error) {
    throw new TypedError('data', error instanceof Error ? error.message : String(error));
  }
};

/**
 * Parses `data` and transforms it with the current settings.
 * Throws a `TypedError` when the cause of a failure is known: `data` when
 * the JSON is invalid or empty, `settings` when `root` doesn't fit it.
 */
export const convert = (data: ValueType): ValueType => {
  const parsed = parse(data);

  if (parsed === undefined) {
    throw new TypedError('data', 'There is no data to render.');
  }

  const converted = transform(parsed);

  if (converted === undefined) {
    const { root } = getSettings();
    const isRootSet = Array.isArray(root) && root.length > 0;

    throw new TypedError(isRootSet ? 'settings' : 'internal', getNoDataMessage());
  }

  return converted;
};

export { generate } from './generate';
export { transform };
