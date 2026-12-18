const configuredApiBase = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/+$/, '');

function resolveApiBase(): string {
  if (!configuredApiBase) return '';
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    const isLocalHost = host === 'localhost' || host === '127.0.0.1';
    const baseIsLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configuredApiBase);
    if (isLocalHost && !baseIsLocal) {
      return '';
    }
  }
  return configuredApiBase;
}

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${resolveApiBase()}${normalizedPath}`;
}
