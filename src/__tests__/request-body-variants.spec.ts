import { testGenerate } from '@openapi-generator-plus/generator-common/dist/testing'
import { DEFAULT_CONFIG, prepare, runSwiftMain } from './common'

const SPEC = 'fixtures/request-body-variants.yml'

describe('request bodies with more than one content', () => {
	test('have a function for each content, and each sends its own media type', async() => {
		const result = await prepare(SPEC, DEFAULT_CONFIG)
		await testGenerate(result, {
			testName: 'request-body-variants',
			postProcess: async(basePath) => {
				await runSwiftMain(basePath, 'fixtures/RequestBodyVariantsCheck.swift', 'RequestBodyVariantsCheck')
			},
		})
	})
})
