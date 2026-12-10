/*
 * Calls each function that the generated client has for the operations of
 * request-body-variants.yml, and checks the request that each call sends.
 *
 * The client sends its requests through a transport that records them, so the
 * check does not need a server. The check exits with a failure status, and
 * prints the reason, when a request is not as expected.
 */

import Foundation
import TestModule

#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

/// A transport that records each request, and returns an empty 204 response.
actor RecordingTransport: APITransport {

    /// The requests that the transport received, in order.
    private(set) var requests: [URLRequest] = []

    func send(_ request: URLRequest) async throws -> (Data, URLResponse) {
        requests.append(request)
        let response = HTTPURLResponse(url: request.url!, statusCode: 204, httpVersion: "HTTP/1.1", headerFields: [:])!
        return (Data(), response)
    }

    /// Returns the last request, and fails when there is none.
    func lastRequest() -> URLRequest {
        guard let request = requests.last else {
            fail("The client did not send a request")
        }
        return request
    }
}

func fail(_ message: String) -> Never {
    FileHandle.standardError.write(Data("FAILED: \(message)\n".utf8))
    exit(1)
}

/// Fails unless the request has the method, the path, a Content-Type that starts with `contentType`, and a body that contains each of `bodyContains`.
func expect(_ request: URLRequest, method: String, path: String, contentType: String, bodyContains: [String], _ name: String) {
    let body = String(decoding: request.httpBody ?? Data(), as: UTF8.self)
    let actualContentType = request.value(forHTTPHeaderField: "Content-Type") ?? "<none>"
    if request.httpMethod != method {
        fail("\(name): the method is \(request.httpMethod ?? "<none>"), not \(method)")
    }
    if request.url?.path != path {
        fail("\(name): the path is \(request.url?.path ?? "<none>"), not \(path)")
    }
    if !actualContentType.hasPrefix(contentType) {
        fail("\(name): the Content-Type is \(actualContentType), not \(contentType)")
    }
    for text in bodyContains where !body.contains(text) {
        fail("\(name): the body does not contain \(text). The body is:\n\(body)")
    }
}

let transport = RecordingTransport()
let configuration = Configuration(basePath: "http://localhost", transport: transport)
let profileApi = ProfileApi(configuration: configuration)
let notesApi = NotesApi(configuration: configuration)

_ = try await profileApi.updateProfile(request: UserProfilePatch(name: "Ada"))
expect(await transport.lastRequest(), method: "PUT", path: "/profile", contentType: "application/json", bodyContains: ["\"name\":\"Ada\""], "updateProfile")

let image = File(data: Data("IMAGEBYTES".utf8), filename: "photo.jpg")
_ = try await profileApi.updateProfileMultipart(request: ProfileImageUpload.MultipartFormData(image: .init(value: image)))
expect(await transport.lastRequest(), method: "PUT", path: "/profile", contentType: "multipart/form-data; boundary=", bodyContains: ["name=\"image\"; filename=\"photo.jpg\"", "IMAGEBYTES"], "updateProfileMultipart")

_ = try await notesApi.createNote(request: Note(text: "hello"))
expect(await transport.lastRequest(), method: "POST", path: "/notes", contentType: "application/json", bodyContains: ["\"text\":\"hello\""], "createNote")

_ = try await notesApi.createNoteForm(request: NoteForm(title: "a b"))
expect(await transport.lastRequest(), method: "POST", path: "/notes", contentType: "application/x-www-form-urlencoded", bodyContains: ["title=a%20b"], "createNoteForm")

_ = try await notesApi.createNoteText(request: "hello")
expect(await transport.lastRequest(), method: "POST", path: "/notes", contentType: "text/plain", bodyContains: ["hello"], "createNoteText")

if await transport.requests.count != 5 {
    fail("The client sent \(await transport.requests.count) requests, not 5")
}
