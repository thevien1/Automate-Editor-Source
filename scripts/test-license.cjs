const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const vm = require('node:vm');
const context = { exports: {} };
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/electron/license.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText, context);
test('packaging requires the literal PRO key; arbitrary and missing keys are denied', () => {
  for (const key of [null, undefined, '', 'FREE', 'pro', 'PRO-123', 'anything', {}, true]) {
    assert.equal(context.exports.isProLicenseKey(key), false);
  }
  assert.equal(context.exports.isProLicenseKey('PRO'), true);
  assert.equal(context.exports.isProLicenseKey(' PRO '), true);
});
