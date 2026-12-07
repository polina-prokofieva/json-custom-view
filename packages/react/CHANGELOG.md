# Changelog

## [0.2.1](https://github.com/polina-prokofieva/json-custom-view/compare/json-custom-view-react-v0.2.0...json-custom-view-react-v0.2.1) (2026-12-07)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * json-custom-view bumped from ^2.0.0 to ^2.1.0

## [0.2.0](https://github.com/polina-prokofieva/json-custom-view/compare/json-custom-view-react-v0.1.0...json-custom-view-react-v0.2.0) (2026-12-02)


### ⚠ BREAKING CHANGES

* `GenerateResultType.errors` is now `GenerateError[]` (`{ type: 'data' | 'settings' | 'usage' | 'internal', message: string }`) instead of `string[]`. Read `error.message` where the string was used. `GenerateError` and `GenerateErrorType` are exported. Passing settings that are not an object (e.g. `null`) now returns a `usage` error, and `undefined` data with a `root` set returns the `data` error "There is no data to render." instead of "There is no data at root ...".

### Features

* report typed errors from generate() ([#32](https://github.com/polina-prokofieva/json-custom-view/issues/32)) ([194e69b](https://github.com/polina-prokofieva/json-custom-view/commit/194e69bd0a11c846c3b08e8899ddfac660f1d697))


### Miscellaneous Chores

* **react:** add npm search keywords ([#30](https://github.com/polina-prokofieva/json-custom-view/issues/30)) ([15db6f2](https://github.com/polina-prokofieva/json-custom-view/commit/15db6f2b0d51c0661e180e250076de28cca6eae3))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * json-custom-view bumped from ^1.2.6 to ^2.0.0
