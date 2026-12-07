# Changelog

## [2.1.0](https://github.com/polina-prokofieva/json-custom-view/compare/json-custom-view-v2.0.0...json-custom-view-v2.1.0) (2026-12-07)


### Features

* add aria-expanded and tree roles to collapsible nodes ([#45](https://github.com/polina-prokofieva/json-custom-view/issues/45)) ([1ac3ace](https://github.com/polina-prokofieva/json-custom-view/commit/1ac3ace6d51becf32a0f8e90115cff145e052a4c)), closes [#41](https://github.com/polina-prokofieva/json-custom-view/issues/41)

## [2.0.0](https://github.com/polina-prokofieva/json-custom-view/compare/json-custom-view-v1.2.6...json-custom-view-v2.0.0) (2026-12-02)


### ⚠ BREAKING CHANGES

* `GenerateResultType.errors` is now `GenerateError[]` (`{ type: 'data' | 'settings' | 'usage' | 'internal', message: string }`) instead of `string[]`. Read `error.message` where the string was used. `GenerateError` and `GenerateErrorType` are exported. Passing settings that are not an object (e.g. `null`) now returns a `usage` error, and `undefined` data with a `root` set returns the `data` error "There is no data to render." instead of "There is no data at root ...".

### Features

* report typed errors from generate() ([#32](https://github.com/polina-prokofieva/json-custom-view/issues/32)) ([194e69b](https://github.com/polina-prokofieva/json-custom-view/commit/194e69bd0a11c846c3b08e8899ddfac660f1d697))
