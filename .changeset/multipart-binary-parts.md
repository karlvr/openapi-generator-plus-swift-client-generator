---
"@openapi-generator-plus/swift-client-generator": patch
---

Document that a multipart part declares a filename only when its `File` has one

With `@openapi-generator-plus/core` 2.35.0 or later, every binary part of a `multipart/form-data` body is a part object with a `File` value, whatever its content type, and it declares the content type from the API specification. Before, only a part of type `application/octet-stream` was a part object, and a binary part of another type was a plain `Data`. Give a filename with `File(data: data, filename: "photo.jpg")`. Some servers, such as Rails, treat a part as an uploaded file only when it has a filename.
