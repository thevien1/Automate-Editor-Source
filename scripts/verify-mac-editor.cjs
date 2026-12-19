// Read-only checks on the final app bundle. Never alters quarantine or system policy.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {execFileSync, spawnSync} = require('node:child_process');
assert.equal(process.platform, 'darwin');
assert.equal(process.arch, 'arm64', 'Must verify on native Apple Silicon');
const bundle = path.resolve(process.argv[2]);
const binary = path.join(bundle, 'Contents/MacOS/SV Browser Automate Editor');
assert.equal(execFileSync('/usr/bin/lipo', ['-archs', binary], {encoding:'utf8'}).trim(), 'arm64');
execFileSync('/usr/bin/codesign', ['--verify', '--deep', '--strict', '--verbose=4', bundle], {stdio:'inherit'});
const signature = spawnSync('/usr/bin/codesign', ['--display', '--verbose=4', bundle], {encoding:'utf8'});
assert.equal(signature.status, 0, signature.stderr);
assert.match(signature.stdout + signature.stderr, /^Signature=adhoc$/m);
const reports = [];
for (const [command,args] of [
  ['/usr/bin/sw_vers',[]],
  ['/usr/bin/codesign',['--display','--verbose=4',bundle]],
  ['/usr/sbin/spctl',['--assess','--type','execute','--verbose=4',bundle]],
  ['/usr/bin/syspolicy_check',['distribution',bundle]],
]) {
  const result = spawnSync(command,args,{encoding:'utf8',timeout:120000});
  const output = (result.stdout || '') + (result.stderr || '');
  reports.push(JSON.stringify({command,args,status:result.status,error:result.error?.message,output},null,2));
  if (/malware|malicious|XProtect.*(?:blocked|detected)|revoked/i.test(output)) {
    fs.writeFileSync('mac-security-report.txt', reports.join('\n'));
    throw Error('macOS security assessment reported malicious content or revoked authorization; do not publish.');
  }
}
fs.writeFileSync('mac-security-report.txt', reports.join('\n'));
console.log('PASS: native ARM64 bundle signature intact. Ad-hoc is not Developer ID/notarization; see mac-security-report.txt for policy assessment.');
