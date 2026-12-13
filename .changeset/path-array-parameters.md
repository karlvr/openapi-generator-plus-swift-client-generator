---
"@openapi-generator-plus/swift-client-generator": patch
---

Join the items of an array path parameter with commas

An array path parameter uses the `simple` style, which joins its items with commas. The generated code used `String(ids)` for the array, which did not compile.
