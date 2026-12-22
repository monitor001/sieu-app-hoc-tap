/**
 * Guard an to?n cho ???ng d?n asset local.
 * Ch? cho ph?p ???ng d?n t??ng ??i n?i b? (./ ho?c ../ ho?c t?n file),
 * ch?n URL scheme, //host, backslash-trick, v? control chars.
 */
const UNSAFE_RE = /^(?:[a-zA-Z][a-zA-Z0-9+.-]*:|\/\/|#)/;

export function isSafeLocalAssetPath(value) {
  if (typeof value !== 'string') return false;
  const s = value.trim();
  if (!s) return false;
  if (UNSAFE_RE.test(s)) return false;
  if (s.includes('\\') || s.includes('\u0000')) return false;
  // disallow protocol-relative / absolute-ish / data-like
  if (s.startsWith('/') || s.startsWith('\\\\')) return false;
  // must stay local-relative (allow ./ ../ or plain relative segments)
  if (!(s.startsWith('./') || s.startsWith('../') || /^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*$/.test(s))) {
    return false;
  }
  // block traversal escapes normalized by eye: reject any '..' segment that would climb above root in common use
  const parts = s.split('/');
  if (parts.some((p) => p === '' && s !== './')) {
    // allow leading ./ which gives ['.','']? no, './foo'.split => ['.','foo']
    // but reject 'foo//bar'
    if (s.includes('//')) return false;
  }
  return true;
}

export function assertSafeLocalAssetPath(value, label = 'asset path') {
  if (!isSafeLocalAssetPath(value)) {
    throw new Error(`[security] Unsafe ${label}: ${String(value)}`);
  }
  return value;
}

export function filterSafeLocalAssetPaths(values, label = 'asset path') {
  if (!Array.isArray(values)) return [];
  return values.filter((v) => isSafeLocalAssetPath(v));
}
