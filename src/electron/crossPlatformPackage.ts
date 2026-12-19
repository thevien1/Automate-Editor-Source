import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const Zip = require('adm-zip');
export function safeToolName(name: string) {
  const clean = name.replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').trim().replace(/[. ]+$/, '');
  if (!clean || clean === '.' || clean === '..') throw Error('Tên ứng dụng không hợp lệ.');
  return clean;
}
export function findMacCompanion(executable: string): string | undefined {
  const bundle = path.resolve(path.dirname(executable), '../..');
  if (!bundle.endsWith('.app')) return;
  const file = path.join(path.dirname(bundle), path.basename(bundle, '.app') + '.svblaunch');
  try {const pkg = JSON.parse(fs.readFileSync(file, 'utf8'));if (pkg.header === 'SVB_LAUNCH_PACKAGE' && typeof pkg.payload === 'string') return file;} catch {}
}
export function makeMacToolZip(template: Buffer, name: string, content: string): Buffer {
  const safe = safeToolName(name), source = new Zip(template), output = new Zip();
  const entries = source.getEntries();
  const roots = [...new Set<string>(entries.map((e: any) => String(e.entryName).split('/')[0]).filter((n: string) => n.endsWith('.app')))];
  if (roots.length !== 1) throw Error('Runtime macOS không có đúng một app.');
  const root = roots[0];let hasAsar = false, hasBinary = false;
  for (const entry of entries) {
    if (!entry.entryName.startsWith(root + '/')) continue;
    const relative = entry.entryName.slice(root.length + 1);
    if (relative.split('/').some((part: string) => part === '..') || relative.includes('\\')) throw Error('Runtime ZIP chứa đường dẫn không hợp lệ.');
    if (relative === 'Contents/Resources/app.asar') hasAsar = true;
    if (relative === 'Contents/MacOS/SV Browser Automate Editor') hasBinary = true;
    const target = safe + '.app/' + relative;
    output.addFile(target, entry.getData(), entry.comment);
    const copy = output.getEntry(target);
    // Copy Unix mode/type, including executable bits and symlink entries. No extraction on Windows.
    copy.header.attr = entry.header.attr; copy.header.made = entry.header.made; copy.header.time = entry.header.time;
  }
  if (!hasAsar || !hasBinary) throw Error('Runtime macOS thiếu engine hoặc executable.');
  output.addFile(safe + '.svblaunch', Buffer.from(content));
  output.addFile('HUONG-DAN.txt', Buffer.from('Giải nén toàn bộ ZIP. Giữ app và file .svblaunch cạnh nhau trong cùng thư mục. Mở app để chạy; không cần cài Editor. ARM64 dành cho Mac Apple Silicon. Không thay đổi nội dung bên trong app đã ký.\n'));
  return output.toBuffer();
}
export async function getMacRuntimeZip(version: string, cacheDir: string): Promise<Buffer> {
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('Phiên bản Runtime không hợp lệ.');
  const name = `SV-Browser-Automate-Editor-${version}-mac-arm64.zip`;
  fs.mkdirSync(cacheDir,{recursive:true});
  const cached = path.join(cacheDir,name), receipt = cached + '.sha256';
  try {
    const expected = fs.readFileSync(receipt,'utf8').trim();const bytes = fs.readFileSync(cached);
    if (/^[a-f0-9]{64}$/.test(expected) && crypto.createHash('sha256').update(bytes).digest('hex') === expected) return bytes;
  } catch {}
  const response = await fetch(`https://api.github.com/repos/thevien1/Automate-Editor-Source/releases/tags/${version}?cache=${Date.now()}`, {headers:{'User-Agent':'SV-Browser-Editor','Accept':'application/vnd.github+json','Cache-Control':'no-cache'},signal:AbortSignal.timeout(30000)});
  if (!response.ok) throw Error(response.status===404 ? `Runtime macOS ${version} chưa được phát hành. Cài Editor mới có đủ bộ Windows và Mac rồi đóng gói lại.` : `Không kiểm tra được Runtime macOS ${version} (HTTP ${response.status}). Kiểm tra kết nối rồi thử lại.`);
  const release: any = await response.json();
  const asset = release.assets?.find((a: any) => a.name === name);
  if (!asset || !/^sha256:[a-f0-9]{64}$/.test(asset.digest || '')) throw Error('Runtime macOS chưa có file ZIP hoặc checksum hợp lệ.');
  const url = `https://github.com/thevien1/Automate-Editor-Source/releases/download/${version}/${name}`;
  if (asset.browser_download_url !== url) throw Error('Nguồn Runtime macOS không hợp lệ.');

  const valid = (data: Buffer) => 'sha256:' + crypto.createHash('sha256').update(data).digest('hex') === asset.digest;
  try {const bytes = fs.readFileSync(cached);if(valid(bytes))return bytes;} catch {}
  const download = await fetch(url,{signal:AbortSignal.timeout(300000)});
  if (!download.ok) throw Error(`Không tải được Runtime macOS (HTTP ${download.status}).`);
  const bytes = Buffer.from(await download.arrayBuffer());if(!valid(bytes))throw Error('Checksum Runtime macOS không khớp.');
  fs.writeFileSync(cached,bytes);fs.writeFileSync(receipt,asset.digest.slice(7));return bytes;
}
