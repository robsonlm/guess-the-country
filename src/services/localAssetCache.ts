const CACHE_NAME = 'atlas-globe-assets-v1';

const blobUrlCache = new Map<string, { blobUrl: string; source: 'cache' | 'network' }>();

function hasCacheApi(): boolean {
  return typeof window !== 'undefined' && 'caches' in window && typeof window.caches?.open === 'function';
}

export interface CachedAssetResult {
  url: string;
  source: 'cache' | 'network' | 'fallback';
}

/**
 * Loads a binary asset (texture/image) from the browser's persistent Cache API first.
 * If not cached locally yet, fetches it once, saves it to Cache API on the user's computer,
 * and returns a local blob URL for zero-latency reuse.
 */
export async function getCachedAssetUrl(url: string): Promise<CachedAssetResult> {
  if (!url) return { url, source: 'fallback' };

  const inMemory = blobUrlCache.get(url);
  if (inMemory) {
    return { url: inMemory.blobUrl, source: 'cache' };
  }

  if (!hasCacheApi()) {
    return { url, source: 'fallback' };
  }

  try {
    const cache = await window.caches.open(CACHE_NAME);
    const cached = await cache.match(url);
    if (cached) {
      const blob = await cached.blob();
      const blobUrl = URL.createObjectURL(blob);
      blobUrlCache.set(url, { blobUrl, source: 'cache' });
      return { url: blobUrl, source: 'cache' };
    }

    const response = await fetch(url);
    if (!response.ok) {
      return { url, source: 'fallback' };
    }

    // Store persistently on the user's computer for future visits
    await cache.put(url, response.clone());
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    blobUrlCache.set(url, { blobUrl, source: 'network' });
    return { url: blobUrl, source: 'network' };
  } catch {
    return { url, source: 'fallback' };
  }
}

/**
 * Downloads and stores assets in the persistent Cache API in the background
 * without blocking rendering.
 */
export async function prefetchLocalAssets(urls: string[]): Promise<void> {
  if (!hasCacheApi()) return;
  try {
    const cache = await window.caches.open(CACHE_NAME);
    await Promise.all(
      urls.filter(Boolean).map(async (url) => {
        const existing = await cache.match(url);
        if (existing) return;
        try {
          const response = await fetch(url);
          if (response.ok) {
            await cache.put(url, response);
          }
        } catch {
          // Non-fatal background cache error
        }
      })
    );
  } catch {
    // Non-fatal Cache API error
  }
}
