// Title and description of every page. Used by the app, by the HTML files made at build time
// (vite.config.js) and by the link previews in proxy.js.
export const SITE_URL = 'https://hadijaya-catering.vercel.app';

export const PAGE_META = {
    '/': {
        title: 'Hadijaya Catering: nasi uduk hijau dan nasi box di Jakarta',
        description: 'Nasi uduk hijau, nasi box dan prasmanan untuk kantor dan acara keluarga di Jakarta sejak 2000. Mulai 10 porsi, pesan lewat WhatsApp.',
    },
    '/menu': {
        title: 'Menu dan harga, Hadijaya Catering',
        description: 'Paket nasi box mulai Rp 30.000 per porsi, plus nasi, lauk, sambel dan kue satuan. Minimal 10 porsi, boleh campur menu.',
    },
    '/order': {
        title: 'Pesan nasi box, Hadijaya Catering',
        description: 'Pilih menu, atur jumlah porsi dan lihat totalnya. Pesanan dikirim lewat WhatsApp, paling lambat H-2.',
    },
    '/about': {
        title: 'Tentang Hadijaya Catering',
        description: 'Hadijaya Catering melayani kantor, instansi dan acara keluarga dari Kebon Jeruk, Jakarta Barat, sejak 2000.',
    },
};

export const NOT_FOUND_META = {
    title: 'Halaman tidak ditemukan, Hadijaya Catering',
    description: 'Halaman ini tidak ada. Lihat menu atau pesan lewat WhatsApp.',
};

const escapeHtml = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Puts a page's title, description, share image and address into the built index.html. */
export function applyMeta(html, { title, description, url, image }) {
    const values = {
        'name="description"': description,
        'property="og:title"': title,
        'property="og:description"': description,
        'property="og:url"': url,
        'property="og:image"': image,
    };
    let result = html.replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(title)}</title>`);
    for (const [attribute, value] of Object.entries(values)) {
        if (!value) continue;
        result = result.replace(new RegExp(`(<meta ${attribute} content=")[^"]*`), (_, start) => start + escapeHtml(value));
    }
    return result;
}
