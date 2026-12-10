import { exec } from 'child_process'
import { promises as fs } from 'fs'
import path from 'path'
import { CodegenConfig } from '@openapi-generator-plus/types'
import { CodegenResult, createCodegenResult } from '@openapi-generator-plus/testing'
import createGenerator from '..'

export const DEFAULT_CONFIG: CodegenConfig = {
	package: {
		name: 'TestModule',
	},
}

export async function prepare(spec: string, config?: CodegenConfig): Promise<CodegenResult> {
	return createCodegenResult(path.resolve(__dirname, spec), config || DEFAULT_CONFIG, createGenerator)
}

export async function build(basePath: string): Promise<void> {
	/* The Node compatibility tests generate the code, but do not build it */
	if (process.env.SKIP_COMPILE) {
		return
	}
	return new Promise(function(resolve, reject) {
		exec(
			'swift build -Xswiftc "-swift-version" -Xswiftc "6"',
			{
				cwd: basePath,
				maxBuffer: 1024 * 1024 * 32,
			},
			function(error, stdout, stderr) {
				if (error) {
					reject(new Error(`${error.cmd || '<unknown>'} exited with code ${error.code || 'unknown'}:\n ${stdout || stderr}`))
				} else {
					resolve()
				}
			}
		)
	})
}

/**
 * Add `sourceFile` to the generated package at `basePath` as the executable target `target`, then build and run it.
 *
 * The target depends on the generated library, and builds in the Swift 6 language mode.
 * The promise rejects when the build fails or the program exits with a failure status.
 * When the `SKIP_COMPILE` environment variable is set, the promise resolves without a build or a run.
 * @param basePath the directory of the generated package
 * @param sourceFile the path of the program's source file, relative to this directory
 * @param target the name of the executable target
 */
export async function runSwiftMain(basePath: string, sourceFile: string, target: string): Promise<void> {
	/* The Node compatibility tests generate the code, but do not build it or run it */
	if (process.env.SKIP_COMPILE) {
		return
	}
	const targetPath = path.join(basePath, 'Sources', target)
	await fs.mkdir(targetPath, { recursive: true })
	await fs.copyFile(path.resolve(__dirname, sourceFile), path.join(targetPath, 'main.swift'))

	/* A manifest is Swift code, so a statement at its end can add a target to the package */
	await fs.appendFile(path.join(basePath, 'Package.swift'), `
package.targets.append(.target(name: "${target}", dependencies: [.target(name: package.name)]))
`)

	return new Promise(function(resolve, reject) {
		exec(
			`swift run -Xswiftc -swift-version -Xswiftc 6 ${target}`,
			{
				cwd: basePath,
				maxBuffer: 1024 * 1024 * 32,
			},
			function(error, stdout, stderr) {
				if (error) {
					reject(new Error(`${error.cmd || '<unknown>'} exited with code ${error.code || 'unknown'}:\n ${stderr || stdout}`))
				} else {
					resolve()
				}
			}
		)
	})
}
