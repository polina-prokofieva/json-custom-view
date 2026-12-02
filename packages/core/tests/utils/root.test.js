import { describe, expect, it } from '@jest/globals';
import { setSettings } from '../../src/settings';
import { getDataByRoot, getLastRootKey } from '../../src/utils/root';
import { isRootTable } from '../../src/utils/root';
import { generateKeyForInnerArray } from '../../src/render/object';
import { TypedError } from '../../src/api/errors';

const tableData = [{ a: 1, b: 2 }, { a: 3, b: 4 }];

const twoLevelsData = {
  first: true,
  second: false,
  third: {
    p1: 123,
    p2: null,
    p3: false,
    p4: 0,
    p5: 'zero',
    p6: 'something else',
  },
  fourth: 123456,
  fifth: 'test string',
};

const dataWithArray = {
  first: true,
  second: false,
  third: {
    p1: 123,
    lbo_options: [
      {
        '@name': 'Running Boards',
        '@code': '137',
        '#text': '1000',
      },
      {
        '@name': 'w/o Leather Seats',
        '@code': '076',
        '#text': '-25',
      },
      {
        '@name': 'Luggage Rack',
        '@code': '043',
        '#text': '0',
      },
    ],
    p6: 'something else',
  },
  fourth: 123456,
  fifth: 'test string',
};

describe('getDataByRoot first level', () => {
  it('Test invalid cases', () => {
    setSettings({ root: '' });
    expect(getDataByRoot({})).toStrictEqual({});
    expect(getDataByRoot(twoLevelsData)).toStrictEqual(twoLevelsData);
    setSettings({ root: 'first' });
    expect(getDataByRoot({})).toBe(undefined);
    setSettings({ root: 'ex' });
    expect(getDataByRoot(twoLevelsData)).toBe(undefined);
  });

  it('Get simple values from first level root', () => {
    setSettings({ root: 'first' });
    expect(getDataByRoot(twoLevelsData)).toBe(true);
    setSettings({ root: 'second' });
    expect(getDataByRoot(twoLevelsData)).toBe(false);
    setSettings({ root: 'fourth' });
    expect(getDataByRoot(twoLevelsData)).toBe(123456);
    setSettings({ root: 'fifth' });
    expect(getDataByRoot(twoLevelsData)).toBe('test string');
  });

  it('Get object from first level root', () => {
    setSettings({ root: 'third' });
    expect(getDataByRoot(twoLevelsData)).toStrictEqual({
      p1: 123,
      p2: null,
      p3: false,
      p4: 0,
      p5: 'zero',
      p6: 'something else',
    });
  });

  const twoLevelsDataWithArray = {
    first: true,
    second: false,
    third: [12, 23, 34, 45, 56, 67],
    fourth: 123456,
    fifth: 'test string',
  };

  it('Get array from first level root', () => {
    setSettings({ root: 'third' });
    expect(getDataByRoot(twoLevelsDataWithArray, 'third')).toStrictEqual([
      12,
      23,
      34,
      45,
      56,
      67,
    ]);
  });
});

describe('getDataByRoot second level', () => {
  it('get simple value from second level object', () => {
    setSettings({ root: ['third', 'p1'] });
    expect(getDataByRoot(twoLevelsData)).toBe(123);
    setSettings({ root: ['third', 'p2'] });
    expect(getDataByRoot(twoLevelsData)).toBe(null);
    setSettings({ root: ['third', 'p3'] });
    expect(getDataByRoot(twoLevelsData)).toBe(false);
    setSettings({ root: ['third', 'p44'] });
    expect(getDataByRoot(twoLevelsData)).toBe(undefined);
  });

  const simpleDataWithArray = {
    p1: true,
    p2: [23, 34, 45, 56, 67, 78],
  };

  it('Data with arrays', () => {
    setSettings({ root: ['p2', 3] });
    expect(getDataByRoot(simpleDataWithArray)).toStrictEqual(56);
    setSettings({ root: ['p2', '3'] });
    expect(getDataByRoot(simpleDataWithArray)).toStrictEqual(56);
    setSettings({ root: 'third' });
    expect(getDataByRoot(dataWithArray)).toStrictEqual(dataWithArray.third);
    setSettings({ root: ['third', 'lbo_options', 1] });
    expect(getDataByRoot(dataWithArray)).toStrictEqual({
      '@name': 'w/o Leather Seats',
      '@code': '076',
      '#text': '-25',
    });
    setSettings({ root: ['third', 'lbo_options', 1, '@name'] });
    expect(getDataByRoot(dataWithArray)).toStrictEqual('w/o Leather Seats');
  });
});

describe('getDataByRoot from string as path', () => {
  it('object elements', () => {
    setSettings({ root: 'third.lbo_options' });
    expect(getDataByRoot(dataWithArray)).toStrictEqual([
      {
        '@name': 'Running Boards',
        '@code': '137',
        '#text': '1000',
      },
      {
        '@name': 'w/o Leather Seats',
        '@code': '076',
        '#text': '-25',
      },
      {
        '@name': 'Luggage Rack',
        '@code': '043',
        '#text': '0',
      },
    ]);
  });
  it('object elements', () => {
    setSettings({ root: 'third.lbo_options[1]' });
    expect(getDataByRoot(dataWithArray)).toStrictEqual({
      '@name': 'w/o Leather Seats',
      '@code': '076',
      '#text': '-25',
    });
  });
});

describe('getDataByRoot when the path breaks', () => {
  const getError = () => {
    try {
      getDataByRoot(twoLevelsData);
    } catch (error) {
      return error;
    }
    return null;
  };

  it.each([
    ['a missing step', ['ex', 'p1'], 'Root "ex.p1" breaks at "ex".'],
    ['a missing nested step', 'third.p44.x', 'Root "third.p44.x" breaks at "p44".'],
    ['a primitive step', 'third.p1.x', 'Root "third.p1.x" breaks at "p1".'],
    ['a null step', 'third.p2.x', 'Root "third.p2.x" breaks at "p2".'],
    ['a string step', 'fifth.0', 'Root "fifth.0" breaks at "fifth".'],
  ])('throws a settings error for %s', (_, root, message) => {
    setSettings({ root });
    const error = getError();

    expect(error).toBeInstanceOf(TypedError);
    expect(error.type).toBe('settings');
    expect(error.message).toBe(message);
  });

  it('returns undefined when only the last step is missing', () => {
    setSettings({ root: 'third.p44' });
    expect(getDataByRoot(twoLevelsData)).toBe(undefined);
  });
});

describe('getLastRootKey', () => {
  it('should return empty string if the root is ""', () => {
    setSettings({ root: '' });
    expect(getLastRootKey()).toStrictEqual('');
  });
  it('should return the last key of the root', () => {
    setSettings({ root: ['one', 'two', 3, 'four'] });
    expect(getLastRootKey()).toStrictEqual('four');
  });
  it('should return the last key of the root when it is a number', () => {
    setSettings({ root: ['one', 'two', 3] });
    expect(getLastRootKey()).toStrictEqual(3);
  });
});


describe('isRootTable', () => {
  it('should return false if `arraysAsTable` is not present', () => {
    setSettings({ root: '' });
    expect(isRootTable(tableData)).toStrictEqual(false);
    setSettings({ root: 'first' });
    expect(isRootTable(tableData)).toStrictEqual(false);
    setSettings({ root: ['first'] });
    expect(isRootTable(tableData)).toStrictEqual(false);
    setSettings({ root: ['first', 'second'] });
    expect(isRootTable(tableData)).toStrictEqual(false);
  });

  it('should return true if root is "" and `arraysAsTable` is [""]', () => {
    setSettings({ root: '', arraysAsTable: [''] });
    expect(isRootTable(tableData)).toStrictEqual(true);
    setSettings({ root: [''], arraysAsTable: [''] });
    expect(isRootTable(tableData)).toStrictEqual(true);
    setSettings({ root: undefined, arraysAsTable: [''] });
    expect(isRootTable(tableData)).toStrictEqual(true);
  });

  it('should return true if root is "first" and `arraysAsTable` is ["first"]', () => {
    setSettings({ root: 'first', arraysAsTable: ['first'] });
    expect(isRootTable(tableData)).toStrictEqual(true);
    setSettings({ root: ['first'], arraysAsTable: ['first'] });
    expect(isRootTable(tableData)).toStrictEqual(true);
  });

  it('should return false if root is "first" and `arraysAsTable` is ["second"]', () => {
    setSettings({ root: 'first', arraysAsTable: ['second'] });
    expect(isRootTable(tableData)).toStrictEqual(false);
    setSettings({ root: ['first'], arraysAsTable: ['second'] });
    expect(isRootTable(tableData)).toStrictEqual(false);
  });

  it('should return true if root is "first" and `arraysAsTable` is ["first", "second"]', () => {
    setSettings({ root: 'first', arraysAsTable: ['first', 'second'] });
    expect(isRootTable(tableData)).toStrictEqual(true);
    setSettings({ root: ['first'], arraysAsTable: ['first', 'second'] });
    expect(isRootTable(tableData)).toStrictEqual(true);
  });

  it('should return true if root is array with more that one value and `arraysAsTable` contain the last key', () => {
    setSettings({ root: ['first', 'second'], arraysAsTable: ['second'] });
    expect(isRootTable(tableData)).toStrictEqual(true);
    setSettings({ root: ['first', 'second', 'third'], arraysAsTable: ['third'] });
    expect(isRootTable(tableData)).toStrictEqual(true);
  });

  it('should return false if the data is not an array of objects', () => {
    setSettings({ root: ['first'], arraysAsTable: ['first'] });
    expect(isRootTable(['a', 'b'])).toStrictEqual(false);
    expect(isRootTable([{ a: 1 }, 'b'])).toStrictEqual(false);
    expect(isRootTable([])).toStrictEqual(false);
    expect(isRootTable({ a: 1 })).toStrictEqual(false);
    expect(isRootTable('string')).toStrictEqual(false);
    expect(isRootTable(null)).toStrictEqual(false);
  });
});

describe('special key for the root array', () => {
  it('uses keysForArrays of the last root key', () => {
    setSettings({ root: ['data', 'addresses'], keysForArrays: { addresses: 'city' } });
    expect(generateKeyForInnerArray(getLastRootKey(), 'array')).toStrictEqual('city');
  });
  it('uses keysForArrays[""] when there is no root', () => {
    setSettings({ keysForArrays: { '': 'city' } });
    expect(generateKeyForInnerArray(getLastRootKey(), 'array')).toStrictEqual('city');
  });
  it('returns null when the root key has no special key', () => {
    setSettings({ root: ['addresses'], keysForArrays: { other: 'city' } });
    expect(generateKeyForInnerArray(getLastRootKey(), 'array')).toStrictEqual(null);
  });
});
