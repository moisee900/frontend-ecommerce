import { getApiBaseUrl } from '@/lib/apiBase';

/** Normalise les anciennes URLs de stockage et remplace localhost en production. */
export function getImageUrl(value: string | null | undefined): string {
  if (!value) return '/product-placeholder.svg';

  const imageUrl = value.trim();
  if (!imageUrl) return '/product-placeholder.svg';

  const apiBaseUrl = getApiBaseUrl().replace(/\/+$/, '');
  const normalizeStoragePath = (pathname: string) => {
    const storageIndex = pathname.indexOf('/storage/');
    if (storageIndex < 0) return null;

    const storagePath = pathname.slice(storageIndex);
    return `${apiBaseUrl}${storagePath}`;
  };

  if (imageUrl.startsWith('/') && !imageUrl.startsWith('//')) {
    return normalizeStoragePath(imageUrl) || imageUrl;
  }

  try {
    const parsedUrl = new URL(imageUrl);
    const normalizedStorageUrl = normalizeStoragePath(parsedUrl.pathname);
    if (!normalizedStorageUrl) return imageUrl;

    const apiUrl = new URL(apiBaseUrl, typeof window === 'undefined' ? 'http://localhost' : window.location.origin);
    const usesConfiguredApiHost = parsedUrl.host === apiUrl.host;
    const usesLocalHost = ['localhost', '127.0.0.1', '0.0.0.0'].includes(parsedUrl.hostname);

    return usesConfiguredApiHost || usesLocalHost ? normalizedStorageUrl : imageUrl;
  } catch {
    return imageUrl;
  }
}
