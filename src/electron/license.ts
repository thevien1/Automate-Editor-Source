import { SOFTWARE_CODE, SOFTWARE_API_BASE } from './softwareProduct';
import { app, ipcMain } from 'electron';
import fs from 'node:fs';
import path from 'node:path';
const Reader = require(path.join(__dirname, '../scripts/browser-license-reader.cjs'));
const { serverDecision } = require(path.join(__dirname, '../scripts/browser-license-policy.cjs'));
const reader = new Reader();
let pending: Promise<{pro: boolean}> | null = null;
export async function hasProLicense(): Promise<boolean> { return (await browserStatus()).pro; }
function browserStatus(): Promise<{pro: boolean}> {
  if (pending) return pending;
  pending = (async () => {
    const roaming = app.getPath('appData');
    const roots = [path.resolve(process.cwd(), '../GPMLoginGlobal-v1'), 'D:/Phần mềm/GPMLoginGlobal-v1',
      path.join(roaming, 'sv-browser'), path.join(roaming, 'GPMLoginGlobal'),
      path.dirname(process.execPath)];
    const files = roots.flatMap(root => ['license.dat', 'app_data/license.dat', 'SVBrowserData/license.dat', 'GPMData/license.dat'].map(name => path.join(root, name)));
    let hwid: string;
    try { hwid = reader.getHWID(); } catch { return { pro: false }; }
    for (const file of [...new Set(files)]) {
      let stored: any;
      try { stored = JSON.parse(reader.decryptData(fs.readFileSync(file, 'utf8').trim())); } catch { continue; }
      if (typeof stored.key !== 'string' || !stored.key.startsWith('SV-')) continue;
      try {
        const query = new URLSearchParams({key: stored.key, hwid});
        let response = await fetch('https://api.svbrowser.site/api/v1/license/check?' + query, {signal: AbortSignal.timeout(6000)});
        if (response.status === 404) response = await fetch('https://api.svbrowser.site/api/v1/license/verify?' + query, {signal: AbortSignal.timeout(6000)});
        const decision = serverDecision({ok: response.ok, status: response.status, data: await response.json()});
        const type = String(decision.data?.license?.type || stored.payload?.type || '').toLowerCase();
        if (decision.valid === true && !['trial','free'].includes(type)) return {pro: true};
      } catch { /* Cannot confirm entitlement: do not grant packaging. */ }
    }
    return {pro: false};
  })().finally(() => { pending = null; });
  return pending;
}
export async function verifyBuildPassword(password: unknown): Promise<boolean> {
  if (typeof password !== 'string' || !password.trim()) return false;
  const response = await fetch(SOFTWARE_API_BASE+'/status', {
    method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({password: password.trim(), softwareCode: SOFTWARE_CODE}), signal: AbortSignal.timeout(15000),
  });
  if (response.status !== 200) return false;
  const body: any = await response.json();
  const status = body.data || body;
  return body.success !== false && status.isActive === true && status.canActivate === true;
}
export function registerLicenseHandlers() {
  ipcMain.handle('license:status', () => browserStatus());
}
