import { CodegenExternalDocs } from '@openapi-generator-plus/types'
import { Skip } from '@openapi-generator-plus/template-utils'
import { docComment } from './helpers'

/** The documentation comment for a schema, or SKIP when there's nothing to document. */
export function schemaDocumentation(schema: { description: string | null; externalDocs: CodegenExternalDocs | null }): string | Skip {
	return docComment(
		schema.description,
		schema.externalDocs && `<p>External documentation: ${schema.externalDocs.url}</p>`,
		schema.externalDocs?.description,
	)
}
