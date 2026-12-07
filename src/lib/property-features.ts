export const specificationFields = [
  { key: 'bedrooms', label: 'غرف النوم', max: 50 },
  { key: 'bathrooms', label: 'الحمامات', max: 50 },
  { key: 'living_rooms', label: 'الصالات', max: 20 },
  { key: 'kitchens', label: 'المطابخ', max: 20 },
  { key: 'area_sqm', label: 'المساحة (م²)', max: 100000 },
  { key: 'floor_number', label: 'الطابق', max: 200 },
] as const;
export type SpecificationKey = typeof specificationFields[number]['key'];
export type Specifications = Partial<Record<SpecificationKey, number | null>>;
export const specificationColumns = specificationFields.map(f => f.key).join(',');
export const paymentIsVisible = (pay: {payment_enabled?: boolean; payment_details_visible?: boolean} | null) => Boolean(pay && pay.payment_enabled !== false && pay.payment_details_visible !== false);
export const receiptIsRequired = (pay: {payment_enabled?: boolean; payment_details_visible?: boolean; payment_required?: boolean} | null) => paymentIsVisible(pay) && pay?.payment_required !== false;
export function specificationPayload(values: Record<string, string>): Specifications {
  const result: Specifications = {};
  for (const field of specificationFields) {
    const raw = values[field.key];
    if (!raw?.trim()) { result[field.key] = null; continue; }
    const value = Number(raw);
    const min = field.key === 'floor_number' ? -5 : field.key === 'area_sqm' ? 0.01 : 0;
    if (!Number.isFinite(value) || value < min || value > field.max || (field.key !== 'area_sqm' && !Number.isInteger(value))) throw new Error(`قيمة غير صحيحة: ${field.label}`);
    result[field.key] = value;
  }
  return result;
}
export function googleMapsUrl(value: string): string | null {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    const host = url.hostname;
    const allowed = (host === 'maps.app.goo.gl') ||
      (host === 'goo.gl' && url.pathname.startsWith('/maps/')) ||
      ((host === 'www.google.com' || host === 'google.com') && /^\/maps(?:\/|$)/.test(url.pathname)) ||
      host === 'maps.google.com';
    return allowed ? url.href : null;
  } catch { return null; }
}
export function mapsLink(latitude?: number | null, longitude?: number | null, location = '') {
  const sharedUrl = googleMapsUrl(location);
  if (sharedUrl) return sharedUrl;
  const valid = latitude != null && longitude != null && Number.isFinite(latitude) && Number.isFinite(longitude) && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(valid ? `${latitude},${longitude}` : location)}`;
}
export const averageRating = (reviews: {rating: number}[]) => reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null;
