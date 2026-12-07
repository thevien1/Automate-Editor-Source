import { app, ipcMain, safeStorage } from 'electron';
import fs from 'node:fs';
import path from 'node:path';

const ENDPOINT = 'https://api.svbrowser.site/api/v1/software-keys/verify';
export function createLicenseService(deps: {
  verify: (password: string, consume: boolean) => Promise<any>;
  load: () => string | null;
  save: (password: string) => void;
}) {
  let activeKey: string | null = null;
  try { activeKey = deps.load(); } catch { /* no usable activation */ }
  let pending: Promise<any> | null = null;
  return {
    status: () => ({ pro: Boolean(activeKey) }),
    activate(password: unknown): Promise<any> {
      if (pending) return pending;
      if (typeof password !== 'string' || !password.trim() || password.length > 512) {
        return Promise.resolve({ pro: false, error: 'Vui lòng nhập key bản quyền.' });
      }
      const key = password.trim();
      if (key === activeKey) return Promise.resolve({ pro: true });
      pending = (async () => {
        try {
          const check = await deps.verify(key, false);
          if (check?.valid !== true) return { pro: false, error: 'Key không hợp lệ hoặc đã hết lượt kích hoạt.' };
          const consumed = await deps.verify(key, true);
          if (consumed?.valid !== true) return { pro: false, error: 'Không thể kích hoạt key. Vui lòng kiểm tra số lượt còn lại.' };
          // Persist only after the server has accepted activation. Never retry consumption automatically.
          activeKey = key;
          try { deps.save(key); } catch {
            return { pro: true, warning: 'Đã kích hoạt cho phiên này nhưng chưa lưu được trên máy. Không kích hoạt lại để tránh mất thêm lượt.' };
          }
          return { pro: true, remainingActivations: consumed.remainingActivations };
        } catch {
          return { pro: false, error: 'Chưa xác nhận được kích hoạt từ máy chủ. Kiểm tra kết nối và trạng thái key trước khi thử lại để tránh dùng thêm lượt.' };
        } finally { pending = null; }
      })();
      return pending;
    },
  };
}

async function verify(password: string, consume: boolean) {
  const response = await fetch(ENDPOINT, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password, consume }), signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw Error('License verification failed');
  return response.json();
}
let service: ReturnType<typeof createLicenseService> | undefined;
function getService() {
  if (!service) {
    const file = path.join(app.getPath('userData'), 'pro-activation.bin');
    service = createLicenseService({ verify,
      load: () => fs.existsSync(file) && safeStorage.isEncryptionAvailable()
        ? safeStorage.decryptString(fs.readFileSync(file)) : null,
      save: key => {
        if (!safeStorage.isEncryptionAvailable()) throw Error('Encryption unavailable');
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, safeStorage.encryptString(key));
      },
    });
  }
  return service;
}
export function hasProLicense() { return getService().status().pro; }
export function registerLicenseHandlers() {
  ipcMain.handle('license:status', () => getService().status());
  ipcMain.handle('license:activate', (_, key: unknown) => getService().activate(key));
}
