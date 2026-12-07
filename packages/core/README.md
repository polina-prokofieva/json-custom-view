# json-custom-view

[![npm version](https://img.shields.io/npm/v/json-custom-view.svg)](https://www.npmjs.com/package/json-custom-view)
[![npm downloads](https://img.shields.io/npm/dm/json-custom-view.svg)](https://www.npmjs.com/package/json-custom-view)
[![license](https://img.shields.io/npm/l/json-custom-view.svg)](https://github.com/polina-prokofieva/json-custom-view/blob/main/packages/core/package.json)
[![CI](https://github.com/polina-prokofieva/json-custom-view/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/polina-prokofieva/json-custom-view/actions/workflows/test.yml)
[![Sponsor](https://img.shields.io/github/sponsors/polina-prokofieva?label=Sponsor&logo=GitHub)](https://github.com/sponsors/polina-prokofieva)

A customizable JSON viewer for the browser. It renders JSON data as a collapsible HTML tree or tables, with settings to hide, format and transform values. Written in TypeScript, with no runtime dependencies.

## Demo

---

[![json-custom-view renders JSON as a collapsible tree, with a nested array shown as a table](https://raw.githubusercontent.com/polina-prokofieva/json-custom-view/main/docs/demo.gif)](https://polina-prokofieva.github.io/json-custom-view-app/)

Try it in the [demo app](https://polina-prokofieva.github.io/json-custom-view-app/) ([source code](https://github.com/polina-prokofieva/json-custom-view-app)).

## Functions

---

`generate(data, root, settings)` - convert `data` according with converting `settings` and render it to `root`.

| **Name**     | **Type**         | **Default** | **Description**                            |
| ------------ | ---------------- | ----------- | ------------------------------------------ |
| **data**     | String or Object | `''`        | a string which is json or an object        |
| **root**     | DOM Element      | `undefined` | a DOM-node where the data will be rendered |
| **settings** | Object           | `{}`        | an object of settings                      |

Returns an object `{ isRendered, errors }` (`GenerateResultType`):

| **Field**      | **Type**                 | **Description**                                     |
| -------------- | ------------------------ | --------------------------------------------------- |
| **isRendered** | Boolean                  | `true` if the data was rendered into `root`         |
| **errors**     | Array of `GenerateError` | errors collected during the call; empty on success  |

Each error is an object `{ type, message }` (`GenerateError`). `message` is the human-readable text that is also logged and shown in the notification. `type` (`GenerateErrorType`) tells what has to change to fix the error:

| **type**     | **Meaning**                                                      | **Examples**                                                                                            |
| ------------ | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `'data'`     | the JSON in `data` is invalid on its own, whatever the settings  | `data` is not valid JSON; there is no data to render                                                    |
| `'settings'` | a setting is invalid or doesn't fit this JSON                    | there is no data at the `root` setting's path; that path breaks halfway (`Root "a.b.c" breaks at "b".`) |
| `'usage'`    | `generate` was called with wrong arguments (a bug in the caller) | the `root` argument is not a DOM element; the `settings` argument is not an object                      |
| `'internal'` | anything unexpected, i.e. a bug in json-custom-view              | an unexpected exception while converting or rendering                                                   |

Note that the second argument of `generate` (the DOM node) and the `root` setting (a path in the JSON) are different things.

Only `'data'` means that the JSON itself has to be fixed, so branch on `type`, not on the message text:

```js
const { isRendered, errors } = generate(json, node, settings);

if (!isRendered) {
  if (errors.some(({ type }) => type === 'data')) {
    showUploadPage(); // your own code: ask for another JSON
  } else {
    // keep the settings form open: the JSON is fine
    console.warn(errors.map(({ message }) => message));
  }
}
```

`generate` doesn't throw for invalid input. If `data` is not valid JSON, the `settings` argument is not an object, the path in the `root` setting is not found or breaks halfway, or the data can't be converted or rendered, the error is added to `errors`, logged with `console.error` and shown as an error notification in the `root` DOM node (unless `showNotifications` is `false`). In that case no data is rendered and `isRendered` is `false`. If the `root` DOM node is missing, the error is added to `errors` and logged. Warnings (for example about wrong settings) are not added to `errors`.

---

`transform(data, settings)` - convert `data` according with converting `settings`. Returns converted Object. If only the last step of the `root` setting is missing, it returns `undefined`. If the `root` path breaks before its last step, it throws an `Error` with `type: 'settings'` and a message like `Root "a.b.c" breaks at "b".` Unlike `generate`, it doesn't catch errors.

| **Name**     | **Type** | **Default** | **Description**       |
| ------------ | -------- | ----------- | --------------------- |
| **data**     | Object   | `''`        | an object             |
| **settings** | Object   | `{}`        | an object of settings |

## Fields of settings object

---

| **Name**                  | **Type**             | **Default** | **Description**                                                                                                                                                                                                                                                                                      |
| ------------------------- | -------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **root**                  | String or Array      | `''`        | root of json which should be presented. Could be `string` or `array`. If it is `""` the whole json will be presented. If it is a `string` will be returned `data[root]`. `Array` is a path to concrete value. E.g. if to use `['key1', 'key2', ... 'keyn']` you will get `data[key1][key2]...[keyn]`. A string can be a path too: `'key1.key2[0]'`. If there is no data at the path, `generate` returns a `'settings'` error |
| **isFormatKeys**          | Boolean              | `false`     | if it is `true` all keys in CamesCase, snake_case, and kebab-case will be formatted to separate words                                                                                                                                                                                                |
| **nullAppearence**        | String               | `undefined` | string by which will be replaced `null` values                                                                                                                                                                                                                                                       |
| **boolAppearence**        | Array of two Strings | `undefined` | array of strings by which will be replaced `true` and `false` values                                                                                                                                                                                                                                 |
| **hidePropertiesByValue** | Array of Strings     | `undefined` | array of values by which will be hided parameters of your json                                                                                                                                                                                                                                       |
| **hidePropertiesByKey**   | Array of Strings     | `undefined` | array of keys by which will be hided parameters of your json                                                                                                                                                                                                                                         |
| **hideEmpty**             | Boolean              | `true`      | hide fields with an empty object and empty arrays as a value. Fields could also become empty after hiding inner fields                                                                                                                                                                               |
| **isMergeSingleFields**   | Boolean              | `false`     | if there is only one field in an Object or only one element is in an Array it merges to parents field                                                                                                                                                                                                |
| **keysForArrays**         | Object               | `undefined` | an object where keys are names of arrays and values are properties which will be shown as keys for corresponding arrays. For the root array use the last key of `root`, or `''` if `root` is not set (see [Root arrays](#root-arrays))                                                                                                                                                                              |
| **arraysAsTable**         | Array of Strings     | `[]`        | array of keys of parameters which contain an array of objects and which will be presented as a table. For the root array use the last key of `root`, or `''` if `root` is not set (see [Root arrays](#root-arrays))                                                                                                                                                                                                            |
| **showNotifications**     | Boolean              | `true`      | if it's `true` all **errors** and **warnings** will be visible                                                                                                                                                                                                                                       |
| **capitalizeKeys**        | Boolean              | `undefined` | if it's `true` all **keys** will start from capital letter                                                                                                                                                                                                                                           |

## Usage

---

```
import { generate } from 'json-custom-view';

const root = document.querySelector('#main');

generate(JSONdata, root, settings);
```

## Keyboard navigation

---

Keys of the rendered data can be focused with <kbd>Tab</kbd>. While focus is inside the rendered view, <kbd>↑</kbd> and <kbd>↓</kbd> move between visible keys, and <kbd>→</kbd> and <kbd>←</kbd> open and close objects and arrays.

The view uses the ARIA tree roles: the root is a `tree`, each key with its value is a `treeitem` and the children of an object or array are a `group`. Objects and arrays have `aria-expanded`, so screen readers announce whether they are open.

Arrow keys pressed outside the view are not handled, so they keep working as usual on the rest of the page (scrolling, inputs). Before version 1.2.1 the view listened for arrow keys on the whole page.

## Root arrays

---

When the rendered data is an array, `arraysAsTable` and `keysForArrays` refer to it by the last key of `root`. If `root` is not set, the key is `''`.

```
// data: { addresses: [{ city: 'Kyiv', street: '...' }, ...] }

// show the addresses as a table
generate(data, root, { root: 'addresses', arraysAsTable: ['addresses'] });

// show the addresses as a list, using `city` as each element's key
generate(data, root, { root: 'addresses', keysForArrays: { addresses: 'city' } });

// data is the array itself
generate(addresses, root, { arraysAsTable: [''] });
```

## Contributing

---

Bug reports, ideas and pull requests are welcome. See [CONTRIBUTING.md](https://github.com/polina-prokofieva/json-custom-view/blob/main/CONTRIBUTING.md) to get started, and please follow the [Code of Conduct](https://github.com/polina-prokofieva/json-custom-view/blob/main/CODE_OF_CONDUCT.md). To report a security issue, see [SECURITY.md](https://github.com/polina-prokofieva/json-custom-view/blob/main/SECURITY.md).

## Support the project

If json-custom-view is useful to you, you can support its development through [GitHub Sponsors](https://github.com/sponsors/polina-prokofieva). Thank you!

## Commercial support

Need a custom feature, help integrating json-custom-view into your product, or a priority fix? I take on paid work around the library on a case-by-case basis. Get in touch through [my GitHub profile](https://github.com/polina-prokofieva).
