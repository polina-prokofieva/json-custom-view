import { beforeEach, describe, expect, it, test } from '@jest/globals';
import {
  emptyJson,
  jsonObjectOfBoolians,
  jsonOneLevel,
} from './data/constants.js';
import { removeFalseFields } from './data/settings';
import { convert } from '../src/api/api';
import { TypedError } from '../src/api/errors';
import { clearSettings, setSettings } from '../src/settings';

describe('Convert w/o settings object', () => {
  it('Convert empty object', () => {
    const converted = convert(emptyJson);

    expect(converted).toMatchObject({});
  });
});

describe('Remove some fields by value', () => {
  it('Remove false (only) fields from one level', () => {
    const converted = convert(jsonObjectOfBoolians, removeFalseFields);
    expect(converted).toMatchObject({
      first: true,
      third: true,
      fourth: 'something else',
    });
  });
  it('Remove false and null fields from one level', () => {
    const converted = convert(jsonOneLevel, {
      hidePropertiesByValue: [false, null],
    });
    expect(converted).toMatchObject({
      first: true,
      third: true,
      fourth: 'something else',
      seventh: 'string',
      ninth: 0,
      tenth: 'zero',
    });
  });
  it('Remove 0 field from one level', () => {
    const converted = convert(jsonOneLevel, {
      hidePropertiesByValue: [0],
    });
    expect(converted).toMatchObject({
      first: true,
      second: false,
      third: true,
      fourth: 'something else',
      fifth: null,
      sixth: false,
      seventh: 'string',
      eighth: null,
      tenth: 'zero',
    });
  });
  it('Remove "zero" field from one level', () => {
    const converted = convert(jsonOneLevel, {
      hidePropertiesByValue: ['zero'],
    });
    expect(converted).toMatchObject({
      first: true,
      second: false,
      third: true,
      fourth: 'something else',
      fifth: null,
      sixth: false,
      seventh: 'string',
      eighth: null,
      ninth: 0,
    });
  });
  it('Remove several fields different types from one level', () => {
    const converted = convert(jsonOneLevel, {
      hidePropertiesByValue: [false, 0, null, 'zero'],
    });
    expect(converted).toMatchObject({
      first: true,
      third: true,
      fourth: 'something else',
      seventh: 'string',
    });
    expect(converted.first).toBeDefined();
    expect(converted.third).toBeDefined();
    expect(converted.fourth).toBeDefined();
    expect(converted.seventh).toBeDefined();
  });
  it('Remove false and null fields from one level', () => {
    const converted = convert(jsonOneLevel, {
      hidePropertiesByValue: [false, null],
    });
    expect(converted).toMatchObject({
      first: true,
      third: true,
      fourth: 'something else',
      seventh: 'string',
      ninth: 0,
      tenth: 'zero',
    });
  });
  it('Remove 0 field from one level', () => {
    const converted = convert(jsonOneLevel, {
      hidePropertiesByValue: [0],
    });
    expect(converted).toMatchObject({
      first: true,
      second: false,
      third: true,
      fourth: 'something else',
      fifth: null,
      sixth: false,
      seventh: 'string',
      eighth: null,
      tenth: 'zero',
    });
  });
  it('Remove "zero" field from one level', () => {
    const converted = convert(jsonOneLevel, {
      hidePropertiesByValue: ['zero'],
    });
    expect(converted).toMatchObject({
      first: true,
      second: false,
      third: true,
      fourth: 'something else',
      fifth: null,
      sixth: false,
      seventh: 'string',
      eighth: null,
      ninth: 0,
    });
  });
  it('Remove several fields different types from one level', () => {
    const converted = convert(jsonOneLevel, {
      hidePropertiesByValue: [false, 0, null, 'zero'],
    });
    expect(converted).toMatchObject({
      first: true,
      third: true,
      fourth: 'something else',
      seventh: 'string',
    });
    expect(converted.first).toBeDefined();
    expect(converted.third).toBeDefined();
    expect(converted.fourth).toBeDefined();
    expect(converted.seventh).toBeDefined();
  });
});

describe('convert error types', () => {
  const getError = (data) => {
    try {
      convert(data);
    } catch (error) {
      return error;
    }
    return null;
  };

  beforeEach(() => {
    clearSettings();
  });

  it('throws a data error for invalid JSON', () => {
    const error = getError('{ not json');

    expect(error).toBeInstanceOf(TypedError);
    expect(error.type).toBe('data');
  });

  it('throws a data error for invalid JSON even with a root set', () => {
    setSettings({ root: 'a.b' });

    expect(getError('{ not json').type).toBe('data');
  });

  it('throws a data error when there is no data, even with a root set', () => {
    setSettings({ root: 'a' });
    const error = getError(undefined);

    expect(error.type).toBe('data');
    expect(error.message).toBe('There is no data to render.');
  });

  it('throws a settings error when there is no data at the root', () => {
    setSettings({ root: 'missing' });
    const error = getError({ a: 1 });

    expect(error.type).toBe('settings');
    expect(error.message).toBe('There is no data at root "missing".');
  });

  it('throws a settings error when the root breaks halfway', () => {
    setSettings({ root: 'a.b.c' });
    const error = getError('{ "a": {} }');

    expect(error.type).toBe('settings');
    expect(error.message).toBe('Root "a.b.c" breaks at "b".');
  });

  it('throws an internal, not a data, error when valid data converts to nothing', () => {
    // A single undefined element is merged into undefined by transform.
    setSettings({ isMergeSingleFields: true, hideEmpty: false });
    const error = getError([undefined]);

    expect(error.type).toBe('internal');
    expect(error.message).toBe('There is no data to render.');
  });

  it('returns the converted data without errors', () => {
    setSettings({ root: 'a' });

    expect(convert('{ "a": { "b": 1 } }')).toEqual({ b: 1 });
  });
});
