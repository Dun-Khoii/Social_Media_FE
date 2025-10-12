interface GeolocationPosition {
  lat: number;
  lng: number;
}

interface ClientLocation extends GeolocationPosition {
  accuracy?: number;
  timestamp: number;
}

/**
 * Lấy vị trí GPS từ browser
 */
export async function getCurrentLocation(): Promise<ClientLocation | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      console.warn("Geolocation not supported");
      resolve(null);
      return;
    }

    const timeoutId = setTimeout(() => {
      console.warn("Geolocation timeout after 8s");
      resolve(null);
    }, 8000);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        clearTimeout(timeoutId);
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        });
      },
      (error) => {
        clearTimeout(timeoutId);
        console.warn("Geolocation error:", {
          code: error.code,
          message: error.message,
        });
        resolve(null);
      },
      {
        enableHighAccuracy: false, // Nhanh hơn, tiêu tốn ít pin
        timeout: 8000,
        maximumAge: 300000, // Cache 5 phút
      }
    );
  });
}

/**
 * Lấy IP công khai của client
 */
export async function getClientIP(): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const response = await fetch("https://api.ipify.org?format=json", {
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.ip;
  } catch (err) {
    console.warn("Failed to get client IP:", err);
    return null;
  }
}

/**
 * Cache location trong session storage
 */
const LOCATION_CACHE_KEY = "user_location_cache";
const LOCATION_CACHE_TTL = 5 * 60 * 1000; // 5 phút

export function getCachedLocation(): ClientLocation | null {
  try {
    const cached = sessionStorage.getItem(LOCATION_CACHE_KEY);
    if (!cached) return null;

    const data = JSON.parse(cached);
    const age = Date.now() - data.timestamp;

    if (age > LOCATION_CACHE_TTL) {
      sessionStorage.removeItem(LOCATION_CACHE_KEY);
      return null;
    }

    return data;
  } catch {
    return null;
  }
}

export function setCachedLocation(location: ClientLocation): void {
  try {
    sessionStorage.setItem(LOCATION_CACHE_KEY, JSON.stringify(location));
  } catch (err) {
    console.warn("Failed to cache location:", err);
  }
}
