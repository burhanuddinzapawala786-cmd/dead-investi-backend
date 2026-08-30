/**
 * @typedef {'function' | 'class' | 'variable' | 'import'} DefinitionType
 */

/**
 * @typedef {Object} Definition
 * @property {string} name - Symbol name defined
 * @property {DefinitionType} type - Type of definition
 * @property {string} file - File path where symbol is defined
 * @property {number} line - Line number of definition
 */

/**
 * @typedef {Object} Usage
 * @property {string} name - Symbol name used
 * @property {string} file - File path where symbol is used
 * @property {number} line - Line number of usage
 */

/**
 * @typedef {Object} DeadCodeResult
 * @property {Definition} definition - The unused definition
 * @property {string} reason - Human-readable reason why it is marked dead
 */

/**
 * Creates a Definition object.
 *
 * @param {string} name - Symbol name defined
 * @param {DefinitionType} type - Definition type ('function'|'class'|'variable'|'import')
 * @param {string} file - Absolute or relative file path
 * @param {number} line - Line number
 * @returns {Definition}
 */
export function createDefinition(name, type, file, line) {
  return { name, type, file, line };
}

/**
 * Creates a Usage object.
 *
 * @param {string} name - Symbol name used
 * @param {string} file - Absolute or relative file path
 * @param {number} line - Line number
 * @returns {Usage}
 */
export function createUsage(name, file, line) {
  return { name, file, line };
}

/**
 * Creates a DeadCodeResult object.
 *
 * @param {Definition} definition - Unused definition object
 * @param {string} reason - Reason why it's considered dead code
 * @returns {DeadCodeResult}
 */
export function createDeadCodeResult(definition, reason) {
  return { definition, reason };
}
