import fs from 'node:fs';
import { createDefinition, createUsage } from './models.js';

/**
 * Parses source code text and extracts definitions and identifier usages using zero external dependencies.
 *
 * @param {string} source - Source code content
 * @param {string} filePath - Absolute or relative file path
 * @returns {{ definitions: import('./models.js').Definition[], usages: import('./models.js').Usage[] }}
 */
export function parseSource(source, filePath) {
  const definitions = [];
  const usages = [];
  const lines = source.split(/\r?\n/);

  // Regex patterns for matching definitions
  const funcRegex = /\b(?:async\s+)?function\s+([A-Za-z_$][A-Za-z0-9_$]*)/g;
  const classRegex = /\bclass\s+([A-Za-z_$][A-Za-z0-9_$]*)/g;
  const varRegex = /\b(?:const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)/g;
  const importNamedRegex = /\bimport\s*\{([^}]+)\}\s*from/g;
  const importDefaultRegex = /\bimport\s+([A-Za-z_$][A-Za-z0-9_$]*)\s+from/g;
  const importNamespaceRegex = /\bimport\s+\*\s+as\s+([A-Za-z_$][A-Za-z0-9_$]*)\s+from/g;
  const identifierRegex = /\b[A-Za-z_$][A-Za-z0-9_$]*\b/g;

  lines.forEach((lineText, idx) => {
    const lineNum = idx + 1;

    // Strip line comments for cleaner matching
    const cleanLine = lineText.replace(/\/\/.*$/, '');

    // Function definitions
    let match;
    funcRegex.lastIndex = 0;
    while ((match = funcRegex.exec(cleanLine)) !== null) {
      definitions.push(createDefinition(match[1], 'function', filePath, lineNum));
    }

    // Class definitions
    classRegex.lastIndex = 0;
    while ((match = classRegex.exec(cleanLine)) !== null) {
      definitions.push(createDefinition(match[1], 'class', filePath, lineNum));
    }

    // Variable definitions
    varRegex.lastIndex = 0;
    while ((match = varRegex.exec(cleanLine)) !== null) {
      definitions.push(createDefinition(match[1], 'variable', filePath, lineNum));
    }

    // Named imports
    importNamedRegex.lastIndex = 0;
    while ((match = importNamedRegex.exec(cleanLine)) !== null) {
      const specifiers = match[1].split(',');
      for (const spec of specifiers) {
        const cleanName = spec.trim().split(/\s+as\s+/).pop().trim();
        if (cleanName) {
          definitions.push(createDefinition(cleanName, 'import', filePath, lineNum));
        }
      }
    }

    // Default imports
    importDefaultRegex.lastIndex = 0;
    while ((match = importDefaultRegex.exec(cleanLine)) !== null) {
      definitions.push(createDefinition(match[1], 'import', filePath, lineNum));
    }

    // Namespace imports
    importNamespaceRegex.lastIndex = 0;
    while ((match = importNamespaceRegex.exec(cleanLine)) !== null) {
      definitions.push(createDefinition(match[1], 'import', filePath, lineNum));
    }

    // Usages (all identifier tokens on line)
    identifierRegex.lastIndex = 0;
    while ((match = identifierRegex.exec(cleanLine)) !== null) {
      usages.push(createUsage(match[0], filePath, lineNum));
    }
  });

  return { definitions, usages };
}

/**
 * Reads a JavaScript/TypeScript file from disk and parses its definitions and usages using Node's built-in fs module.
 *
 * @param {string} filePath - Absolute or relative file path on disk
 * @returns {{ definitions: import('./models.js').Definition[], usages: import('./models.js').Usage[] }}
 */
export function parseFile(filePath) {
  try {
    const source = fs.readFileSync(filePath, 'utf-8');
    return parseSource(source, filePath);
  } catch (err) {
    console.error(`Warning: Failed to read file ${filePath}: ${err.message}`);
    return { definitions: [], usages: [] };
  }
}
