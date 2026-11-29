import { getSettings } from '../settings';
import { isObject } from './isObject';
import { TypedError } from '../api/errors';
import { ArrayOrObjectValueType, ObjectValueType, ValueType } from '../types';

const isContainer = (value: ValueType | undefined): value is ArrayOrObjectValueType =>
  !!value && typeof value === 'object';

/**
 * Returns the value at `root` in `data`, or `undefined` when the last step
 * of `root` is missing. Throws a `settings` error when the path breaks
 * before its last step: a step is missing or its value is not an object or
 * an array, so the next step can't be read.
 */
export const getDataByRoot = (data: ArrayOrObjectValueType): ValueType => {
  const { root } = getSettings();

  if (!Array.isArray(root)) return data;

  let current: ValueType | undefined = data;

  for (let index = 0; index < root.length; index++) {
    if (!isContainer(current)) {
      throw new TypedError(
        'settings',
        `Root "${root.join('.')}" breaks at "${root[index - 1]}".`
      );
    }

    current = (current as ObjectValueType)[root[index]];
  }

  return current as ValueType;
};

/**
 * The key under which the root data lives: the last part of `root`,
 * or '' when the whole JSON is rendered.
 */
export const getLastRootKey = (): string => {
  const { root } = getSettings();

  return (Array.isArray(root) && root[root.length - 1]) || '';
};

export const isRootTable = (data: ValueType): boolean => {
  const { arraysAsTable = [] } = getSettings();

  return (
    Array.isArray(data) &&
    data.length > 0 &&
    data.every((item) => isObject(item)) &&
    arraysAsTable.includes(getLastRootKey())
  );
};
