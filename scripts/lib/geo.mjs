// Latitude and longitude to UTM north (NAD83), the grid the terrain files use: zone 11 for Yosemite, 10 for Crater Lake. Good to about a meter.
export const FT = 3.28084;
export function utm(lat, lon, zone = 11) {
  const f = Math.PI / 180, A = 6378137, e2 = 0.00669438, k0 = 0.9996, l0 = (zone * 6 - 183) * f;
  lat *= f; lon *= f;
  const ep = e2 / (1 - e2), N = A / Math.sqrt(1 - e2 * Math.sin(lat) ** 2), T = Math.tan(lat) ** 2, C = ep * Math.cos(lat) ** 2, B = Math.cos(lat) * (lon - l0);
  const M = A * ((1 - e2 / 4 - 3 * e2 * e2 / 64) * lat - (3 * e2 / 8 + 3 * e2 * e2 / 32) * Math.sin(2 * lat) + (15 * e2 * e2 / 256) * Math.sin(4 * lat));
  return [k0 * N * (B + (1 - T + C) * B ** 3 / 6 + (5 - 18 * T + T * T + 72 * C) * B ** 5 / 120) + 5e5, k0 * (M + N * Math.tan(lat) * (B * B / 2 + (5 - T + 9 * C + 4 * C * C) * B ** 4 / 24))];
}
