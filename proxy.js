// Vercel Routing Middleware, set up in vercel.json to run on /order only.
//
// Shared order links such as /order?menu=3&porsi=50 get their own preview in WhatsApp:
// the dish, the portions and the total. That depends on the link, so no static file can hold it.
// Everything else (page addresses, page titles, "not found") is static config in vercel.json.
import { next } from '@vercel/functions';
import menu from './public/data/menu.json' with { type: 'json' };
import { applyMeta } from './src/pageMeta.js';
import { MIN_PORTIONS, formatCurrency } from './src/utils/order.js';
import { orderLink, parseOrderLink } from './src/utils/orderLink.js';

const menuById = new Map(menu.map(item => [item.id, item]));

export default async function proxy(request) {
    const url = new URL(request.url);
    const order = parseOrderLink(url.searchParams);
    const item = order ? menuById.get(order.menuId) : undefined;
    if (!item) return next();

    try {
        // The cookie lets password-protected preview deployments answer this request too.
        const page = await fetch(new URL('/order.html', url), {
            headers: { cookie: request.headers.get('cookie') ?? '' },
            redirect: 'manual',
        });
        if (!page.ok) return next();

        const html = applyMeta(await page.text(), {
            title: `${order.qty} porsi ${item.name}`,
            description: `Total ${formatCurrency(item.price * order.qty)}, ${formatCurrency(item.price)} per porsi. ${item.desc}. Minimal ${MIN_PORTIONS} porsi, pesan lewat WhatsApp.`,
            url: new URL(orderLink(item.id, order.qty), url).href,
            image: new URL(`/share/${item.id}.jpg`, url).href,
        });
        return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate' } });
    } catch (error) {
        // A missing preview must never stop someone from ordering.
        console.error('Order link preview failed:', error);
        return next();
    }
}
