// Current license convention: only the literal PRO key enables packaging.
// This is a local feature gate, not server-verified license authentication.
export function isProLicenseKey(key: unknown): boolean {
  return typeof key === 'string' && key.trim() === 'PRO';
}
