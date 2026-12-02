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

export type KeysMap = { [key: string]: string };

export interface InnerSettingsType {
  keysDict: KeysMap;
  keysOldToNew: KeysMap;
}

export type NotificationType = 'warning' | 'error';

export interface NotificationObjectType {
  type: NotificationType;
  text: string;
}

export type ValueType =
  | string
  | number
  | boolean
  | null
  | ValueType[]
  | ObjectValueType;

export type ObjectValueType = { [key: string]: ValueType };

export type ArrayOrObjectValueType = ValueType[] | ObjectValueType;

/**
 * What the user would have to change to fix an error:
 * - `data`: the main JSON is invalid on its own, with any settings;
 * - `settings`: a setting is invalid or doesn't fit this JSON;
 * - `usage`: `generate` was called with wrong arguments;
 * - `internal`: anything unexpected, i.e. a library bug.
 */
export type GenerateErrorType = 'data' | 'settings' | 'usage' | 'internal';

export interface GenerateError {
  type: GenerateErrorType;
  message: string;
}

export interface GenerateResultType {
  /** `true` if the data was rendered into `nodeElement`. */
  isRendered: boolean;
  /** Errors collected during the call; empty on success. */
  errors: GenerateError[];
}
