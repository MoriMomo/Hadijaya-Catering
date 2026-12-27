import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import proxy from './proxy';

const html = readFileSync('index.html', 'utf8');
const visit = (query, headers) => proxy(new Request(`https://example.test/order${query}`, { headers }));
const servePage = (response = () => new Response(html)) => {
    const fetchPage = vi.fn(async () => response());
    vi.stubGlobal('fetch', fetchPage);
    return fetchPage;
};
const passedThrough = (response) => response.headers.get('x-middleware-next') === '1';

describe('order link previews', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('describes the shared order', async () => {
        const fetchPage = servePage();
        const body = await (await visit('?menu=3&porsi=50', { cookie: 'a=b' })).text();
        expect(body).toContain('<title>50 porsi Paket C - Nasi Uduk Ijo + Ayam Goreng</title>');
        expect(body).toMatch(/og:description" content="Total Rp\s1\.500\.000/);
        expect(body).toContain('og:image" content="https://example.test/share/3.jpg"');
        expect(body).toContain('og:url" content="https://example.test/order?menu=3&amp;porsi=50"');
        expect(body).toContain('id="root"');
        const [target, options] = fetchPage.mock.calls[0];
        expect(target.href).toBe('https://example.test/order.html');
        expect(options.headers.cookie).toBe('a=b');
    });

    it('leaves ordinary, unknown and malformed links alone without fetching', async () => {
        const fetchPage = servePage();
        for (const query of ['', '?menu=999', '?menu=abc', '?menu=-1', '?menu=<script>']) {
            expect(passedThrough(await visit(query))).toBe(true);
        }
        expect(fetchPage).not.toHaveBeenCalled();
    });

    it('never repeats text from the address, and uses 10 portions when the count is unusable', async () => {
        servePage();
        const body = await (await visit('?menu=3&porsi=<b>x')).text();
        expect(body).toContain('<title>10 porsi Paket C');
        expect(body).not.toContain('<b>x');
    });

    it('still opens the order page when the preview cannot be made', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        servePage(() => new Response(null, { status: 302 }));
        expect(passedThrough(await visit('?menu=3'))).toBe(true);
        servePage(() => { throw new Error('offline'); });
        expect(passedThrough(await visit('?menu=3'))).toBe(true);
    });
});
