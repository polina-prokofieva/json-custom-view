declare module 'json-custom-view' {
  export type ValueType =
    | string
    | number
    | boolean
    | null
    | ValueType[]
    | ObjectValueType;

  export type ObjectValueType = { [key: string]: ValueType };

  export interface keysForArraysType {
    [key: string]: string;
  }

  export type RootType = string | string[];

  export interface SettingsType {
    [key: string]: unknown;
    root?: RootType;
    isFormatKeys?: boolean;
    nullAppearence?: string;
    boolAppearence?: [string, string];
    hidePropertiesByValue?: string[];
    hidePropertiesByKey?: string[];
    hideEmpty?: boolean;
    isMergeSingleFields?: boolean;
    keysForArrays?: keysForArraysType;
    arraysAsTable?: string[];
    showNotifications?: boolean;
    capitalizeKeys?: boolean;
  }

  /**
   * What the user would have to change to fix an error:
   * - `data`: the main JSON is invalid on its own, with any settings
   *   (it is not valid JSON, or there is no data at all);
   * - `settings`: a setting is invalid or doesn't fit this JSON
   *   (e.g. `root` is not found or breaks halfway);
   * - `usage`: `generate` was called with wrong arguments
   *   (`nodeElement` is not a node element, `customSettings` is not an object);
   * - `internal`: anything unexpected, i.e. a bug in the library.
   */
  export type GenerateErrorType = 'data' | 'settings' | 'usage' | 'internal';

  export interface GenerateError {
    type: GenerateErrorType;
    /** Human-readable message; the same text is shown in the notification. */
    message: string;
  }

  export interface GenerateResultType {
    /** `true` if the data was rendered into `nodeElement`. */
    isRendered: boolean;
    /** Errors collected during the call; empty on success. */
    errors: GenerateError[];
  }

  /**
   * Converts `data` with `customSettings` and renders it into `nodeElement`.
   *
   * Returns a `GenerateResultType`: `isRendered` tells whether the data was
   * rendered, and `errors` lists the errors from the call (empty on
   * success). Each error has a `type` (see `GenerateErrorType`) and a
   * `message`. Warnings are not included in `errors`.
   *
   * Never throws for invalid input. On an error, it is reported in
   * `errors`, its message goes to `console.error` and, if
   * `showNotifications` is on, an error notification is rendered into
   * `nodeElement`. No data is rendered in that case. If `nodeElement` is
   * missing at runtime, the error is reported in `errors` and logged, but
   * nothing is rendered.
   *
   * Arrow-key navigation is handled only while focus is inside the
   * rendered view.
   */
  export const generate: (
    data: ValueType,
    nodeElement: HTMLElement,
    customSettings?: SettingsType
  ) => GenerateResultType;

  export const transform: (
    data: ValueType,
    customSettings?: SettingsType
  ) => object;
}
