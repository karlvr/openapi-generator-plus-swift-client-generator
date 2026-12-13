import { CodegenOperation, CodegenOperationGroup, CodegenParameter } from '@openapi-generator-plus/types'
import { each, identifier, isArray, maybe, stringLiteral, ts, when } from '@openapi-generator-plus/template-utils'
import { SwiftContext } from '../types'
import { requestParameter } from './requestParameter'
import { requestBody } from './requestBody'
import { parameterCount, values } from './helpers'
import { arrayToString } from './arrayToString'

/**
 * An expression with the text of the path parameter `parameter`, whose value is in `value`, before
 * percent encoding. An array parameter uses the `simple` style, which joins its items with commas.
 */
function pathParameterText(parameter: CodegenParameter, value: string, ctx: SwiftContext): string {
	return isArray(parameter) ? arrayToString(parameter, value, ',', ctx) : `String(${value})`
}

export interface BuildRequestOptions {
	/**
	 * Only apply the path parameters, producing a request for the operation's URL that the caller
	 * can customise themselves.
	 */
	pathOnly: boolean
	/** The expression holding the value of a parameter, given the parameter's name. */
	value: (name: string) => string
}

/**
 * The value of the `Accept` header for an operation: the media types that the client parses from its
 * responses, or `null` when no response has content.
 */
function acceptHeader(operation: CodegenOperation): string | null {
	const mediaTypes = new Set<string>()
	for (const response of values(operation.responses)) {
		if (response.defaultContent) {
			mediaTypes.add(response.defaultContent.mediaType.mediaType)
		}
	}
	return mediaTypes.size > 0 ? [...mediaTypes].join(', ') : null
}

/**
 * The statements that build the `URLRequest` for an operation, ending with `localVarRequest`
 * holding the request.
 *
 * The request is _not_ authorized and the configuration's `finalizeRequestBlock` is _not_ applied;
 * both of those happen when the request is sent, so that the caller may modify the request first.
 *
 * `localVarHeaderParameter.removeAll()` is emitted so that Swift doesn't complain that the variable
 * could be a `let` when no headers are added.
 */
export function buildRequest(operation: CodegenOperation, group: CodegenOperationGroup, ctx: SwiftContext, options: BuildRequestOptions): string {
	const generator = ctx.generatorContext.generator()
	const { pathOnly, value } = options
	const request = !pathOnly && operation.requestBody?.nativeType ? operation.requestBody : null
	const accept = acceptHeader(operation)

	/* The headers, cookies and body are only applied when we're applying all of the parameters.
	   Rendered separately so the block collapses to nothing when the operation has none of them. */
	const headersAndBody = pathOnly ? '' : ts`
${each(values(operation.headerParams), parameter => ts`
${requestParameter(parameter, { dest: 'localVarHeaderParameter', value: value(identifier(generator, parameter.name)), encoding: parameter.encoding }, ctx)}
`, '\n')}
${when(parameterCount(operation.cookieParams), () => ts`
var localVarCookieParams = [NameValuePair]()
${each(values(operation.cookieParams), parameter => ts`
${requestParameter(parameter, { dest: 'localVarCookieParams', value: value(identifier(generator, parameter.name)), encoding: parameter.encoding }, ctx)}
`, '\n')}
localVarHeaderParameter.set("Cookie", localVarCookieParams.toString(separator: "; "))
`)}
${when(request, () => request!.required ? ts`
${requestBody(request!, ctx)}
` : ts`
if let ${request!.name} = ${request!.name} {
    ${requestBody(request!, ctx)}
}
`)}
`

	return ts`
let localVarPath = "${group.path}${operation.path}"
    ${each(values(operation.pathParams), parameter => `.replacingOccurrences(of: "{${parameter.serializedName}}", with: (${pathParameterText(parameter, value(identifier(generator, parameter.name)), ctx)}).addingPercentEncoding(withAllowedCharacters: .urlPathSegmentAllowed)!)`, '\n')}

var localVarHeaderParameter = [NameValuePair]()
localVarHeaderParameter.removeAll()
${when(accept, () => `localVarHeaderParameter.set("Accept", ${stringLiteral(ctx.generatorContext, accept!)})`)}

var localVarUrlComponents = URLComponents(string: "\\(self.basePath)\\(localVarPath)")!
var localVarQueryParameter = [NameValuePair]()
if let localVarExistingQueryItems = localVarUrlComponents.queryItems {
    localVarQueryParameter.append(queryItems: localVarExistingQueryItems)
}

${when(!pathOnly && parameterCount(operation.queryParams), () => ts`
${each(values(operation.queryParams), parameter => requestParameter(parameter, { dest: 'localVarQueryParameter', value: value(identifier(generator, parameter.name)), encoding: parameter.encoding }, ctx), '\n')}
`)}
localVarUrlComponents.percentEncodedQueryItems = localVarQueryParameter.count > 0 ? localVarQueryParameter.toPercentEncodedURLQueryItems() : nil

var localVarRequest = URLRequest(url: localVarUrlComponents.url!, cachePolicy: self.cachePolicy, timeoutInterval: self.timeoutInterval)
localVarRequest.httpMethod = ${stringLiteral(ctx.generatorContext, operation.httpMethod)}

${maybe(headersAndBody)}
localVarHeaderParameter.forEach { item in localVarRequest.addValue(item.value!, forHTTPHeaderField: item.name) }`
}
