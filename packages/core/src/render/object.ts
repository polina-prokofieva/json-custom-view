import { createSimpleDOMElement } from './general';
import { convertByMask } from '../utils/formatKeys';
import { renderTableValue } from './renderTable';
import { getSettings, getOldKey } from '../settings';
import styles from '../assets/style.module.less';
import { ArrayOrObjectValueType, ObjectValueType, ValueType } from '../types';

// The `opened` class and `aria-expanded` are always set together, so that
// the chevron and the state read by screen readers can't get out of sync.
const setOpened = (fieldElement: HTMLElement, opened: boolean): void => {
  fieldElement.classList.toggle(styles.opened, opened);
  fieldElement.setAttribute('aria-expanded', String(opened));
};

export const openField = (fieldElement: HTMLElement): void => {
  setOpened(fieldElement, true);
};

export const closeField = (fieldElement: HTMLElement): void => {
  setOpened(fieldElement, false);
};

export const isOpen = (fieldElement: HTMLElement): boolean =>
  fieldElement.classList.contains(styles.opened);

export const toggleVisibility = (fieldElement: HTMLElement): void => {
  const opened = !isOpen(fieldElement);
  setOpened(fieldElement, opened);

  if (!opened) {
    const allOpenedChildren = fieldElement.querySelectorAll<HTMLElement>(
      `.${styles.opened}`
    );

    allOpenedChildren.forEach((element) => closeField(element));
  }
};

export const generateKeyForInnerArray = (
  key: string,
  type:
    | 'array'
    | 'string'
    | 'object'
    | 'number'
    | 'boolean'
    | 'undefined'
    | 'bigint'
    | 'symbol'
    | 'function'
): string | null => {
  const settings = getSettings();
  const oldKey = getOldKey(key);
  const { keysForArrays } = settings;

  return keysForArrays && keysForArrays[oldKey] && type === 'array'
    ? keysForArrays[oldKey]
    : null;
};

export const renderObject = (
  data: ArrayOrObjectValueType,
  className: string = styles.main,
  specialKeys?: string
): HTMLElement => {
  const settings = getSettings();
  // Children of a node form a group; any other list (the root, or an
  // object inside a table cell) is a tree of its own.
  const mainElement = createSimpleDOMElement('div', null, className, {
    role: className === styles.value ? 'group' : 'tree',
  });

  for (const key in data) {
    const value = (data as ObjectValueType)[key];
    const type = Array.isArray(value) ? 'array' : typeof value;

    const objectElement = createSimpleDOMElement(
      'div',
      null,
      [styles.field, styles[value === null ? 'null' : type]],
      { role: 'treeitem', tabindex: '0' }
    );

    const { arraysAsTable } = settings;
    const oldKey = getOldKey(key);

    const specialKeyForInnerArray: string | null = generateKeyForInnerArray(
      key,
      type
    );

    const specialKey = specialKeys
      ? convertByMask(value as ObjectValueType, specialKeys)
      : key;

    const { keyElement, fragment } = renderField(specialKey, value, {
      specialKeyForInnerArray,
      renderAsTable:
        type === 'array' && arraysAsTable && arraysAsTable.includes(oldKey),
    });

    objectElement.appendChild(fragment);

    if (typeof value === 'object' && value !== null) {
      // Without a label, the name of the node would be the text of all of
      // its children.
      objectElement.setAttribute('aria-label', keyElement.textContent);
      closeField(objectElement);
    }

    keyElement.addEventListener('click', () => toggleVisibility(objectElement));

    mainElement.appendChild(objectElement);
  }

  return mainElement;
};

export const renderSimpleValue = (
  value: number | string | null | boolean | undefined
): DocumentFragment => {
  const fragment = document.createDocumentFragment();

  fragment.appendChild(
    createSimpleDOMElement('span', String(value), styles.value)
  );

  return fragment;
};

const renderField = (
  key: string,
  value: ValueType,
  {
    specialKeyForInnerArray,
    renderAsTable,
  }: { specialKeyForInnerArray: string | null; renderAsTable: boolean }
): { keyElement: HTMLElement; fragment: DocumentFragment } => {
  const fragment = document.createDocumentFragment();
  const keyElement = createSimpleDOMElement('span', key, styles.key);

  if (typeof value === 'object' && value !== null) {
    fragment.appendChild(keyElement);
    const renderedValue = renderAsTable
      ? renderTableValue(value as ObjectValueType[])
      : renderObject(value, styles.value, specialKeyForInnerArray);
    fragment.appendChild(renderedValue);
  } else {
    keyElement.appendChild(createSimpleDOMElement('span', ':', styles.value));
    fragment.appendChild(keyElement);
    fragment.appendChild(
      renderSimpleValue(value as string | number | boolean | null)
    );
  }

  return { keyElement, fragment };
};
