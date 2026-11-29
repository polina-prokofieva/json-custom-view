import { renderData, renderNotificationsInto } from '../render/general';
import { clearNotifications } from '../notifications';
import { setSettings, checkSettings } from '../settings';
import { GenerateError, GenerateResultType, SettingsType, ValueType } from '../types';
import { isObject } from '../utils/isObject';
import { convert } from './api';
import { TypedError, toGenerateError } from './errors';
import { isNodeElement, reportError } from './helpers';

/**
 * Converts `data` with `customSettings` and renders it into `nodeElement`.
 *
 * Returns `{ isRendered, errors }`: whether the data was rendered and the
 * errors from the call (empty on success; warnings are not included).
 * Each error is `{ type, message }`, where `type` tells what has to change:
 * - `data`: `data` is not valid JSON or is empty, whatever the settings;
 * - `settings`: a setting doesn't fit this data, e.g. `root` is not found;
 * - `usage`: `nodeElement` is not a node element or `customSettings` is
 *   not an object;
 * - `internal`: anything unexpected, i.e. a bug in the library.
 *
 * Never throws for invalid input. On an error, the error is added to
 * `errors`, its message goes to `console.error` and, if
 * `showNotifications` is on, an error notification is rendered into
 * `nodeElement`. No data is rendered in that case.
 * If `nodeElement` is missing, the error is added to `errors` and logged.
 */
export const generate = (
  data: ValueType,
  nodeElement: HTMLElement,
  customSettings?: SettingsType
): GenerateResultType => {
  clearNotifications();

  const result: GenerateResultType = {
    isRendered: false,
    errors: []
  };

  if (!isNodeElement(nodeElement)) {
    const error: GenerateError = {
      type: 'usage',
      message: 'The second parameter of the "generate" function should be a node element.'
    };

    reportError(error.message);
    return {
      isRendered: false,
      errors: [error]
    };
  }

  let mainElement: HTMLElement | null = null;

  try {
    if (customSettings !== undefined && !isObject(customSettings)) {
      // Fall back to the default settings, so that the notification is
      // shown according to them and not to the previous call's settings.
      setSettings();
      throw new TypedError(
        'usage',
        'The third parameter of the "generate" function should be an object of settings.'
      );
    }

    setSettings(customSettings);
    checkSettings();

    const converted = convert(data);

    mainElement = renderData(converted);

    result.isRendered = true;

  } catch (error) {
    const generateError = toGenerateError(error);

    result.errors.push(generateError);
    reportError(generateError.message);
  }

  renderNotificationsInto(nodeElement);

  if (mainElement) {
    nodeElement.appendChild(mainElement);
  }

  return result;
};
