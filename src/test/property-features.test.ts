import { describe, expect, it } from 'vitest';
import { averageRating, googleMapsUrl, mapsLink, paymentIsVisible, receiptIsRequired, specificationPayload } from '@/lib/property-features';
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
  it('opens pasted Google Maps share URLs directly without resolving them', () => {
    for (const url of ['https://maps.app.goo.gl/example', 'https://goo.gl/maps/example', 'https://www.google.com/maps/place/Khartoum', 'https://maps.google.com/?q=15.5,32.56']) {
      expect(mapsLink(null, null, url)).toBe(url);
    }
    expect(mapsLink(15.5,32.56,'https://maps.app.goo.gl/example')).toBe('https://maps.app.goo.gl/example');
  });
  it('rejects unsafe and unrelated location URLs', () => {
    for (const url of ['javascript:alert(1)', 'http://maps.app.goo.gl/example', 'https://maps.app.goo.gl.evil.com/a', 'https://evil.com/maps/a', 'https://user:pass@maps.app.goo.gl/a', 'https://google.com/search?q=test']) {
      expect(googleMapsUrl(url)).toBeNull();
    }
  });
});
