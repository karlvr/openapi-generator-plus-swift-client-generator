import { CodegenOperation } from '@openapi-generator-plus/types'
import { Skip } from '@openapi-generator-plus/template-utils'
import { docComment } from './helpers'

/** The documentation comment for an operation, or SKIP when there's nothing to document. */
export function operationDocumentation(operation: CodegenOperation): string | Skip {
	return docComment(
		operation.summary,
		operation.description,
		operation.externalDocs && `<p>External documentation: ${operation.externalDocs.url}</p>`,
		operation.externalDocs?.description,
	)
}
