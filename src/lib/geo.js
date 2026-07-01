import { Platform } from 'react-native';
import * as Location from 'expo-location';

// Geolocation helpers that work on both native (expo-location) and web
// (falls back to the browser Geolocation API, which expo-location also wraps,
// but we keep an explicit fallback so the web build degrades gracefully).

const DEFAULT_LOCATION = {
  // A neutral default (central London) used only when permission is denied so
  // the discovery screen still has something to render.
  latitude: 51.5074,
  longitude: -0.1278,
  isFallback: true,
};

export async function requestLocation() {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return { location: DEFAULT_LOCATION, granted: false };
    }
    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      location: {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        isFallback: false,
      },
      granted: true,
    };
  } catch (err) {
    // On web, permission dialogs can throw when denied/unsupported.
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.geolocation) {
      return webGeolocation();
    }
    return { location: DEFAULT_LOCATION, granted: false };
  }
}

function webGeolocation() {
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          location: {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            isFallback: false,
          },
          granted: true,
        }),
      () => resolve({ location: DEFAULT_LOCATION, granted: false }),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  });
}

// Haversine distance in kilometres between two {latitude, longitude} points.
export function distanceKm(a, b) {
  if (!a || !b) return Infinity;
  const R = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.asin(Math.sqrt(h));
}

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

// Human-friendly distance label.
export function formatDistance(km) {
  if (!isFinite(km)) return 'far away';
  if (km < 1) return `${Math.round(km * 1000)} m away`;
  if (km < 10) return `${km.toFixed(1)} km away`;
  return `${Math.round(km)} km away`;
}

// Deterministically scatter a point around an origin by a bearing/offset so we
// can place seed groups "near" wherever the user actually is. Uses a small
// degree offset (~0.009 deg ≈ 1km) rather than random so results are stable.
export function offsetPoint(origin, index) {
  const angle = (index * 137.5 * Math.PI) / 180; // golden-angle spread
  const ring = 1 + (index % 4); // 1..4 km-ish rings
  const dLat = (ring * 0.009) * Math.cos(angle);
  const dLon = (ring * 0.009) * Math.sin(angle);
  return {
    latitude: origin.latitude + dLat,
    longitude: origin.longitude + dLon,
  };
}
