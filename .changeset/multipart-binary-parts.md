---
"@openapi-generator-plus/swift-client-generator": major
---

Send every binary part of a multipart body as a `File`, whatever its content type

The generator now uses `@openapi-generator-plus/core` 2.35.0. With it, every binary part of a `multipart/form-data` body is a part object with a `File` value, and the part declares the content type from the API specification. Before, only a part of type `application/octet-stream` was a part object, and a binary part of another type was a plain `Data`. A required multipart request body is now also non-optional.

Callers must change. Wrap the content of a binary part that was a plain `Data` in its part object, with `File(data: data)`, or `File(data: data, filename: "photo.jpg")` to declare a filename. A part declares a filename only when its `File` has one. Some servers, such as Rails, treat a part as an uploaded file only when it has a filename.
