import { describe, expect, it } from 'vitest';
import { averageRating, mapsLink, paymentIsVisible, receiptIsRequired, specificationPayload } from '@/lib/property-features';
describe('platform enhancement rules', () => {
  it('shows payment only when enabled and visible', () => {
    expect(paymentIsVisible({payment_enabled:true,payment_details_visible:true})).toBe(true);
    expect(paymentIsVisible({payment_enabled:false,payment_details_visible:true})).toBe(false);
    expect(paymentIsVisible({payment_enabled:true,payment_details_visible:false})).toBe(false);
  });
  it('requires receipts only for visible required payments', () => {
    expect(receiptIsRequired({payment_enabled:true,payment_details_visible:true,payment_required:true})).toBe(true);
    expect(receiptIsRequired({payment_enabled:false,payment_details_visible:true,payment_required:true})).toBe(false);
  });
  it('keeps missing specifications empty and rejects invalid counts', () => {
    expect(specificationPayload({bedrooms:'3',bathrooms:''}).bathrooms).toBeNull();
    expect(() => specificationPayload({bedrooms:'2.5'})).toThrow();
  });
  it('opens Google Maps with coordinates or location fallback', () => {
    expect(mapsLink(15.5,32.56,'الخرطوم')).toBe('https://www.google.com/maps/search/?api=1&query=15.5%2C32.56');
    expect(mapsLink(null,null,'الخرطوم')).toContain(encodeURIComponent('الخرطوم'));
  });
  it('averages ratings', () => expect(averageRating([{rating:5},{rating:3}])).toBe(4));
});
