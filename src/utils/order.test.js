import { beforeAll, describe, expect, it, vi } from 'vitest';
import { buildOrderMessage, buildWhatsAppUrl, getOrderDateRange, isOrderDateAllowed, parseQty, toLocalISODate } from './order';

beforeAll(() => {
    // Regression guard: the date bug only shows up east of UTC.
    vi.stubEnv('TZ', 'Asia/Jakarta');
});

describe('order dates', () => {
    it('uses the local calendar day, not the UTC day, before 07:00 in Jakarta', () => {
        expect(toLocalISODate(new Date(2026, 11, 30, 6, 0))).toBe('2026-12-30');
        expect(toLocalISODate(new Date(2026, 11, 30, 0, 1))).toBe('2026-12-30');
    });

    it('allows H-2 up to 30 selectable days, across a year boundary', () => {
        expect(getOrderDateRange(new Date(2026, 11, 30, 6, 0))).toEqual({ min: '2027-01-01', max: '2027-01-30' });
    });

    it('rejects empty and out-of-range dates', () => {
        const range = { min: '2027-01-01', max: '2027-01-30' };
        expect(isOrderDateAllowed('2027-01-01', range)).toBe(true);
        expect(isOrderDateAllowed('2027-01-30', range)).toBe(true);
        expect(isOrderDateAllowed('2026-12-31', range)).toBe(false);
        expect(isOrderDateAllowed('2027-01-31', range)).toBe(false);
        expect(isOrderDateAllowed('', range)).toBe(false);
    });
});

describe('parseQty', () => {
    it('keeps digits only, allows an empty field and caps at 4 digits', () => {
        expect(parseQty('100')).toBe(100);
        expect(parseQty('1a0')).toBe(10);
        expect(parseQty('')).toBe('');
        expect(parseQty('123456')).toBe(1234);
    });
});

describe('WhatsApp order', () => {
    const order = {
        name: 'Rina & Budi',
        phone: '+62 812-3456-789',
        date: '2026-12-30',
        lines: [{ name: 'Paket A - Nasi Uduk Ijo + Daging Semur', qty: 100, price: 35000 }],
    };

    it('includes the picked day, line totals and grand total', () => {
        const message = buildOrderMessage(order);
        expect(message).toContain('30 Desember 2026');
        expect(message).toContain('Total porsi: 100');
        expect(message).toMatch(/Estimasi Total: Rp\s3\.500\.000/);
    });

    it('survives URL encoding, including + and &', () => {
        const url = new URL(buildWhatsAppUrl('6288808656200', buildOrderMessage(order)));
        expect(url.pathname).toBe('/6288808656200');
        expect(url.searchParams.get('text')).toBe(buildOrderMessage(order));
        expect(url.searchParams.get('text')).toContain('Ijo + Daging');
    });
});
