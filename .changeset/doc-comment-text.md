---
"@openapi-generator-plus/swift-client-generator": patch
---

Compile an API whose descriptions contain `/*` or `*/`

The generated code now writes every description, summary and external documentation link from the API specification as `///` documentation comments. Before, schemas, operations and responses used `/** … */` block comments. Swift block comments can be nested, so a description such as `/files/*/raw` or `src/**/*.ts` opened a comment that did not close, and the generated code did not compile.
