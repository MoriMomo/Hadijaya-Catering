import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { NOT_FOUND_META, PAGE_META, SITE_URL, applyMeta } from '../src/pageMeta.js';

const HERO = 'images/hadijaya/makanan/nasi-uduk-hijau-hero.webp';
const DEFAULT_SHARE = `${SITE_URL}/share/default.jpg`;

/**
 * After the build, writes:
 * - one HTML file per page, so search engines and shared links see that page's own title
 * - 404.html, which Vercel serves with a real "not found" status
 * - /thumbs/<id>.webp for the menu and /share/<id>.jpg for link previews
 */
export function pages() {
    let root;
    let outDir;
    return {
        name: 'hadijaya-pages',
        apply: 'build',
        configResolved(config) {
            root = config.root;
            outDir = path.resolve(config.root, config.build.outDir);
        },
        async writeBundle() {
            const publicFile = (url) => path.join(root, 'public', url);
            const menu = JSON.parse(await readFile(publicFile('data/menu.json'), 'utf8'));
            const html = await readFile(path.join(outDir, 'index.html'), 'utf8');
            const page = (name, meta) => writeFile(path.join(outDir, name), applyMeta(html, meta));

            await Promise.all(['thumbs', 'share'].map(dir => mkdir(path.join(outDir, dir), { recursive: true })));

            const share = (source, name) => sharp(source).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 78 }).toFile(path.join(outDir, 'share', name));

            await Promise.all([
                ...Object.entries(PAGE_META).map(([url, meta]) => (
                    page(url === '/' ? 'index.html' : `${url.slice(1)}.html`, { ...meta, url: SITE_URL + url, image: DEFAULT_SHARE })
                )),
                page('404.html', { ...NOT_FOUND_META, url: SITE_URL, image: DEFAULT_SHARE }),
                share(publicFile(HERO), 'default.jpg'),
                ...menu.filter(item => item.img).flatMap(({ id, img }) => {
                    const source = publicFile(decodeURI(img));
                    return [
                        sharp(source).resize(200, 200, { fit: 'cover' }).webp({ quality: 78 }).toFile(path.join(outDir, 'thumbs', `${id}.webp`)),
                        share(source, `${id}.jpg`),
                    ];
                }),
            ]);
        },
    };
}
