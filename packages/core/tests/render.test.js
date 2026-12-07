/**
 * @jest-environment jsdom
 */
import { beforeEach, describe, expect, it } from '@jest/globals';
import { generate } from '../src/api/api';

const addresses = [
  { city: 'Kyiv', street: 'Khreshchatyk' },
  { city: 'Lviv', street: 'Rynok' },
];

let container;

const render = (data, settings) => {
  generate(data, container, settings);
  return container.lastElementChild;
};

const keyTexts = (element) =>
  [...element.querySelectorAll(':scope > .field > .key')].map((key) =>
    key.textContent.replace(/:$/, '')
  );

beforeEach(() => {
  container = document.createElement('div');
});

describe('render the root array as a table', () => {
  it('renders a table when the last root key is in arraysAsTable', () => {
    const main = render(
      { addresses },
      { root: 'addresses', arraysAsTable: ['addresses'] }
    );

    expect(main.classList).toContain('main');
    expect(main.classList).toContain('opened');
    const table = main.querySelector('table');
    expect(table).not.toBeNull();
    expect(
      [...table.querySelectorAll('th')].map((th) => th.textContent)
    ).toStrictEqual(['city', 'street']);
    expect(table.querySelectorAll('tbody tr')).toHaveLength(2);
  });

  it('renders a table for the whole data with arraysAsTable [""]', () => {
    const main = render(addresses, { arraysAsTable: [''] });

    expect(main.classList).toContain('main');
    expect(main.querySelector('table')).not.toBeNull();
  });

  it('does not render a table for an array of plain values', () => {
    const main = render(['a', 'b'], { arraysAsTable: [''] });

    expect(main.querySelector('table')).toBeNull();
    expect(main.classList).toContain('main');
  });
});

describe('render the root array as a list', () => {
  it('keeps the main class', () => {
    const main = render(addresses, {});

    expect(main.classList).toContain('main');
    expect(main.querySelector('table')).toBeNull();
    expect(keyTexts(main)).toStrictEqual(['0', '1']);
  });

  it('uses keysForArrays of the last root key for element keys', () => {
    const main = render(
      { addresses },
      { root: 'addresses', keysForArrays: { addresses: 'city' } }
    );

    expect(keyTexts(main)).toStrictEqual(['Kyiv', 'Lviv']);
  });

  it('uses keysForArrays[""] when there is no root', () => {
    const main = render(addresses, { keysForArrays: { '': 'city' } });

    expect(keyTexts(main)).toStrictEqual(['Kyiv', 'Lviv']);
  });
});

describe('render a root object', () => {
  it('keeps the main class', () => {
    const main = render({ a: 1, b: 'two' }, {});

    expect(main.classList).toContain('main');
    expect(keyTexts(main)).toStrictEqual(['a', 'b']);
  });
});

describe('accessibility tree', () => {
  const press = (element, key) =>
    element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

  it('adds tree, treeitem and group roles', () => {
    const main = render({ a: 1, b: { c: 2 } }, {});

    expect(main.getAttribute('role')).toBe('tree');
    const fields = main.querySelectorAll('.field');
    expect([...fields].map((field) => field.getAttribute('role'))).toStrictEqual(
      ['treeitem', 'treeitem', 'treeitem']
    );
    expect(
      main.querySelector('.field.object > .value').getAttribute('role')
    ).toBe('group');
  });

  it('makes fields, not keys, focusable', () => {
    const main = render({ a: 1, b: { c: 2 } }, {});

    main.querySelectorAll('.field').forEach((field) => {
      expect(field.getAttribute('tabindex')).toBe('0');
    });
    expect(main.querySelector('.key[tabindex]')).toBeNull();
  });

  it('sets aria-expanded only on objects and arrays', () => {
    const main = render({ a: 1, b: { c: 2 }, d: [1], e: null }, {});
    const [a, b, , d, e] = main.querySelectorAll('.field');

    expect(a.hasAttribute('aria-expanded')).toBe(false);
    expect(b.getAttribute('aria-expanded')).toBe('false');
    expect(d.getAttribute('aria-expanded')).toBe('false');
    expect(e.hasAttribute('aria-expanded')).toBe(false);
  });

  it('labels objects and arrays with their key only', () => {
    const main = render({ b: { c: 2 } }, {});

    expect(main.querySelector('.field').getAttribute('aria-label')).toBe('b');
  });

  it('keeps aria-expanded in sync with clicks, closing nested nodes too', () => {
    const main = render({ b: { c: { d: 1 } } }, {});
    const [outer, inner] = main.querySelectorAll('.field.object');
    const keyOf = (field) => field.querySelector(':scope > .key');

    keyOf(outer).click();
    keyOf(inner).click();
    expect(outer.getAttribute('aria-expanded')).toBe('true');
    expect(inner.getAttribute('aria-expanded')).toBe('true');

    keyOf(outer).click();
    expect(outer.getAttribute('aria-expanded')).toBe('false');
    expect(inner.getAttribute('aria-expanded')).toBe('false');
    expect(inner.classList).not.toContain('opened');
  });

  it('keeps aria-expanded in sync with the arrow keys', () => {
    document.body.appendChild(container);
    const main = render({ b: { c: 2 } }, {});
    const field = main.querySelector('.field');

    field.focus();
    press(field, 'ArrowRight');
    expect(field.getAttribute('aria-expanded')).toBe('true');
    expect(field.classList).toContain('opened');

    press(field, 'ArrowDown');
    expect(document.activeElement.textContent).toBe('c:2');

    press(document.activeElement, 'ArrowUp');
    press(field, 'ArrowLeft');
    expect(field.getAttribute('aria-expanded')).toBe('false');
    expect(field.classList).not.toContain('opened');
    container.remove();
  });

  it('makes objects inside table cells trees of their own', () => {
    const main = render(
      { rows: [{ a: { b: 1 } }] },
      { arraysAsTable: ['rows'] }
    );

    expect(main.querySelector('td > .cell').getAttribute('role')).toBe('tree');
  });
});
