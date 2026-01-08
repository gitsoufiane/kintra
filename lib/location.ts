// Calculate distance between two coordinates (Haversine formula)
export function getDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
}

/**
 * Format distance in a privacy-friendly approximate way.
 * Used for people discovery to avoid revealing exact user locations.
 * Returns ranges like "< 1 km", "~2 km", "~5 km", "10+ km"
 */
export function formatApproximateDistance(km: number): string {
  if (km < 1) {
    return "< 1 km";
  }
  if (km < 2) {
    return "~1 km";
  }
  if (km < 3) {
    return "~2 km";
  }
  if (km < 5) {
    return "~3 km";
  }
  if (km < 7) {
    return "~5 km";
  }
  if (km < 10) {
    return "~8 km";
  }
  if (km < 15) {
    return "~10 km";
  }
  if (km < 20) {
    return "~15 km";
  }
  if (km < 30) {
    return "~20 km";
  }
  return "30+ km";
}
