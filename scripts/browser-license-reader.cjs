// Read-only compatibility with SV Browser license.dat and its machine identifier.
const crypto=require('crypto');
const {execSync}=require('child_process');
class BrowserLicenseReader {
  getHWID() {
    if (this.cachedHwid) return this.cachedHwid;
    let rawHwid = '';
    if (process.platform === 'darwin') {
      const { execFileSync } = require('child_process');
      const output = execFileSync('/usr/sbin/ioreg', ['-rd1', '-c', 'IOPlatformExpertDevice'], { encoding: 'utf8' });
      const uuid = output.match(/"IOPlatformUUID"\s*=\s*"([^"]+)"/);
      if (!uuid) throw Error('Không đọc được mã định danh máy Mac.');
      const hash = crypto.createHash('sha256').update(uuid[1] + 'HWID_PEPPER').digest('hex').toUpperCase();
      this.cachedHwid = 'HWID-' + hash.slice(0, 4) + '-' + hash.slice(4, 8) + '-' + hash.slice(8, 12) + '-' + hash.slice(12, 16);
      return this.cachedHwid;
    }
    try {
      const out = execSync('reg query HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Cryptography /v MachineGuid', {
        encoding: 'utf8',
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'ignore']
      });
      const match = out.match(/MachineGuid\s+REG_SZ\s+([a-f0-9\-]+)/i);
      if (match && match[1]) rawHwid += match[1].trim();
    } catch (e) {}

    try {
      const cmd = 'powershell -NoProfile -Command "(Get-CimInstance Win32_ComputerSystemProduct).UUID"';
      const out = execSync(cmd, {
        encoding: 'utf8',
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'ignore']
      });
      if (out && out.trim()) rawHwid += '-' + out.trim();
    } catch (e) {}

    if (!rawHwid) {
      const os = require('os');
      rawHwid = os.hostname() + '-' + os.platform() + '-' + os.arch() + '-' + (os.cpus()[0]?.model || 'UNKNOWN_CPU');
    }

    const hash = crypto.createHash('sha256').update(rawHwid + 'HWID_PEPPER').digest('hex').toUpperCase();
    this.cachedHwid = 'HWID-' + hash.substring(0, 4) + '-' + hash.substring(4, 8) + '-' + hash.substring(8, 12) + '-' + hash.substring(12, 16);
    return this.cachedHwid;
  }


  decryptData(encryptedText) {
    const decipher = crypto.createDecipheriv(
      'aes-256-cbc',
      Buffer.alloc(32, 'GPM_SECRET_HASH_KEY_2026'),
      Buffer.alloc(16, 'IV_GPM_IV_2026')
    );
    let dec = decipher.update(encryptedText, 'hex', 'utf8');
    dec += decipher.final('utf8');
    return dec;
  }


}
module.exports=BrowserLicenseReader;
