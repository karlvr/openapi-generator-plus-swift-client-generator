---
"@openapi-generator-plus/swift-client-generator": minor
---

Add a method for each further media type of a request body

An operation's method sends the first media type of its request body, as before. Each further media type with a different body type now gets its own method, such as `updateProfileMultipart` for `multipart/form-data`, which sends that media type to the same path. Before, the client could not send the further media types.
