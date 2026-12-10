/* https://jestjs.io/docs/en/configuration */
module.exports = {
	preset: 'ts-jest',
	testEnvironment: 'node',
	testPathIgnorePatterns: [
		'/node_modules/',
		'/dist/',
		'/test-output/',
		'/test-input/',
	],
	/* Only run files with test or spec in their filename, so we can have support files in __tests__ */
	testRegex: '(\\.|/)(test|spec)\\.[jt]sx?$',
	/* The compile tests build the generated Swift. A large spec, such as xero_accounting.yaml, can take
	   more than 90 seconds on a slow CI runner. */
	testTimeout: 300000,
}
