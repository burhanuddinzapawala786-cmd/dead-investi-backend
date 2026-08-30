import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createDefinition, createUsage, createDeadCodeResult } from './models.js';

/**
 * Cross-references all definitions against all usages across the project
 * to identify dead code (definitions with zero references outside their declaration site).
 *
 * @param {import('./models.js').Definition[]} allDefinitions - List of all code definitions
 * @param {import('./models.js').Usage[]} allUsages - List of all symbol usages
 * @returns {import('./models.js').DeadCodeResult[]} List of dead code results
 */
export function findDeadCode(allDefinitions, allUsages) {
  if (!allDefinitions || allDefinitions.length === 0) {
    return [];
  }

  const deadCodeResults = [];

  for (const def of allDefinitions) {
    // A definition is referenced if there is at least one usage of the same name
    // that is NOT on the exact definition line in the exact definition file.
    const isReferenced = allUsages.some((usage) => {
      if (usage.name !== def.name) {
        return false;
      }
      const isSameFileAndLine = usage.file === def.file && usage.line === def.line;
      return !isSameFileAndLine;
    });

    if (!isReferenced) {
      deadCodeResults.push(
        createDeadCodeResult(
          def,
          `Symbol '${def.name}' of type '${def.type}' is defined but never referenced`
        )
      );
    }
  }

  return deadCodeResults;
}

// Standalone runner using sample data when executed directly
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  console.log('Running analyzer.js standalone demo with sample data...');

  const sampleDefinitions = [
    createDefinition('usedFunc', 'function', 'src/app.js', 5),
    createDefinition('unusedFunc', 'function', 'src/app.js', 12),
    createDefinition('UnusedClass', 'class', 'src/models.js', 3),
    createDefinition('usedVar', 'variable', 'src/config.js', 1),
    createDefinition('unusedVar', 'variable', 'src/config.js', 2),
  ];

  const sampleUsages = [
    // Declaration site usages (should be ignored)
    createUsage('usedFunc', 'src/app.js', 5),
    createUsage('unusedFunc', 'src/app.js', 12),
    createUsage('UnusedClass', 'src/models.js', 3),
    createUsage('usedVar', 'src/config.js', 1),
    createUsage('unusedVar', 'src/config.js', 2),

    // Actual references elsewhere
    createUsage('usedFunc', 'src/main.js', 20),
    createUsage('usedVar', 'src/app.js', 8),
  ];

  const deadCode = findDeadCode(sampleDefinitions, sampleUsages);

  console.log(`Input definitions: ${sampleDefinitions.length}`);
  console.log(`Input usages: ${sampleUsages.length}`);
  console.log(`Found dead code items: ${deadCode.length}\n`);

  for (const item of deadCode) {
    console.log(
      `- [${item.definition.type}] ${item.definition.name} (${item.definition.file}:${item.definition.line})`
    );
  }
}
