import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSource } from '../src/parser.js';
import { findDeadCode } from '../src/analyzer.js';

test('dead-code-investigator: unused function detection', () => {
  const code = `
    function unusedFunction() {
      return 'I am never called';
    }

    function usedFunction() {
      return 'I am called';
    }

    usedFunction();
  `;

  const { definitions, usages } = parseSource(code, 'test/file.js');
  const deadCode = findDeadCode(definitions, usages);

  const deadNames = deadCode.map((d) => d.definition.name);
  assert.deepEqual(deadNames, ['unusedFunction']);
  assert.strictEqual(deadCode[0].definition.type, 'function');
});

test('dead-code-investigator: unused class detection', () => {
  const code = `
    class UnusedClass {
      render() {}
    }

    class UsedClass {
      constructor() {}
    }

    const instance = new UsedClass();
    console.log(instance);
  `;

  const { definitions, usages } = parseSource(code, 'test/file.js');
  const deadCode = findDeadCode(definitions, usages);

  const deadNames = deadCode.map((d) => d.definition.name);
  assert.deepEqual(deadNames, ['UnusedClass']);
  assert.strictEqual(deadCode[0].definition.type, 'class');
});

test('dead-code-investigator: unused import detection', () => {
  const code = `
    import { unusedImport, usedImport } from './utils.js';

    console.log(usedImport);
  `;

  const { definitions, usages } = parseSource(code, 'test/file.js');
  const deadCode = findDeadCode(definitions, usages);

  const deadNames = deadCode.map((d) => d.definition.name);
  assert.deepEqual(deadNames, ['unusedImport']);
  assert.strictEqual(deadCode[0].definition.type, 'import');
});
