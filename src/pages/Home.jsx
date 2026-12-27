import { useRef } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import PackagePicker from '../components/PackagePicker';
import PageLink from '../components/PageLink';
import { COMPANY_INFO } from '../constants/data';
import { TESTIMONIALS, TRUSTED_PARTNERS } from '../constants/testimonials';
import { useMenu } from '../features/menu/useMenu';
import { gsap, prefersCalm, useGSAP } from '../utils/motion';
import { MIN_PORTIONS, formatCurrency } from '../utils/order';
import { orderLink } from '../utils/orderLink';

gsap.registerPlugin(ScrollTrigger, SplitText);

const PARTNERS = [...TRUSTED_PARTNERS.companies, ...TRUSTED_PARTNERS.government];
const CONFIRMED_TESTIMONIALS = TESTIMONIALS.filter(t => t.confirmed);

// Dishes shown large on the home page, with their place in the grid.
const SHOWN_DISHES = [
    { id: 21, span: 'md:col-span-7' },
    { id: 23, span: 'md:col-span-5' },
    { id: 40, span: 'md:col-span-5' },
    { id: 75, span: 'md:col-span-7' },
];

const TIMELINE = [
    { day: 'H-2', title: 'Pesanan masuk', desc: 'Paling lambat dua hari sebelum acara. Kami balas lewat WhatsApp untuk konfirmasi.' },
    { day: 'H-1', title: 'Kami belanja', desc: 'Bahan dibelanjakan sehari sebelum acara Anda. Tidak ada stok lama.' },
    { day: 'Hari H', title: 'Kotak siap', desc: 'Dimasak dan dikemas untuk acara Anda, dari rapat kecil sampai resepsi.' },
];

const Home = () => {
    const menu = useMenu();

    return (
        <>
            <Hero menu={menu} />
            <Dishes items={menu.data} />
            <Timeline ready={!menu.isLoading} />

            <section className="wrap grid items-center gap-12 py-20 md:grid-cols-[2fr_3fr] md:gap-20 md:py-28">
                <div>
                    <h2 className="text-3xl md:text-4xl">Dipercaya oleh mereka</h2>
                    <p className="mt-4 max-w-sm leading-7 text-ink-2">Untuk instansi, kami terdaftar di E-Order sehingga administrasi pengadaannya sudah siap.</p>
                </div>
                <ul className="grid grid-cols-2 items-center gap-10 sm:grid-cols-4">
                    {PARTNERS.map(({ name, logo }) => (
                        <li key={name} className="flex h-14 items-center justify-center">
                            <img src={logo} alt={name} loading="lazy" className="max-h-12 max-w-full object-contain" />
                        </li>
                    ))}
                </ul>
            </section>

            {CONFIRMED_TESTIMONIALS.length > 0 ? (
                <section className="wrap pb-20 md:pb-28">
                    <h2 className="text-3xl md:text-4xl">Kata pelanggan</h2>
                    <ul className="mt-10 grid gap-10 md:grid-cols-3">
                        {CONFIRMED_TESTIMONIALS.map(({ id, name, text }) => (
                            <li key={id}>
                                <blockquote className="text-lg leading-8">{text}</blockquote>
                                <p className="mt-3 font-semibold">{name}</p>
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}

            <section className="bg-wood text-white">
                <div className="wrap flex flex-col items-start gap-8 py-20 md:flex-row md:items-center md:justify-between md:py-28">
                    <div>
                        <h2 className="text-3xl md:text-5xl">Butuh prasmanan?</h2>
                        <p className="mt-4 max-w-md text-lg leading-7 text-white/75">Ceritakan acaranya lewat WhatsApp, kami bantu susun menunya.</p>
                    </div>
                    <a href={`https://wa.me/${COMPANY_INFO.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Tanya lewat WhatsApp</a>
                </div>
            </section>
        </>
    );
};

/** The table from the main photo, with the package picker rising over its edge. */
const Hero = ({ menu }) => {
    const root = useRef(null);

    // The one entrance on the page: the plate settles, the headline is set, the picker comes up.
    useGSAP(() => {
        if (prefersCalm()) return;
        const intro = gsap.timeline();
        intro
            .from('[data-plate]', { scale: 1.06, x: 32, duration: 1.1 })
            .from('[data-picker]', { y: 48, autoAlpha: 0, duration: 0.7, clearProps: 'all' }, 0.35);
        SplitText.create('h1', {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            onSplit: (split) => {
                // Room below the baseline, so the masks do not cut off letters like j and g.
                gsap.set(split.masks, { paddingBottom: '0.2em', marginBottom: '-0.2em' });
                return gsap.from(split.lines, { yPercent: 125, duration: 0.8, stagger: 0.08, onComplete: () => split.revert() });
            },
        });
        intro.from('[data-intro]', { y: 12, autoAlpha: 0, duration: 0.5, clearProps: 'all' }, 0.4);
    }, { scope: root });

    return (
        <section ref={root}>
            <div className="overflow-hidden bg-wood text-white">
                <div className="wrap relative grid items-center gap-2 pt-10 pb-36 md:pb-40 lg:min-h-[min(36rem,calc(100dvh-14rem))] lg:grid-cols-12 lg:pt-6">
                    <div className="relative z-10 lg:col-span-6 xl:col-span-5">
                        <h1 className="text-[2.5rem] leading-[1.1] sm:text-6xl xl:text-[4rem]">Nasi uduk hijau untuk kantor dan acara keluarga</h1>
                        <div data-intro className="mt-5">
                            <p className="max-w-md text-lg leading-7 text-white/75">Dimasak di Kebon Jeruk, dipesan lewat WhatsApp. Mulai {MIN_PORTIONS} porsi.</p>
                            <PageLink to="/menu" className="btn mt-6 border border-white/25 hover:bg-white/10">Lihat menu dan harga</PageLink>
                        </div>
                    </div>
                    <img
                        data-plate
                        src="/images/hadijaya/makanan/nasi-uduk-hijau-piring.webp"
                        alt="Sepiring nasi uduk hijau dengan ayam, sambal, kerupuk, timun dan selada"
                        width={1600} height={788} fetchPriority="high"
                        className="-mx-10 w-[calc(100%+5rem)] max-w-none lg:absolute lg:top-1/2 lg:-right-16 lg:mx-0 lg:-mt-[21%] lg:w-[62%] xl:-right-24 xl:w-[68%]"
                    />
                </div>
            </div>
            <div data-picker className="wrap relative z-10 -mt-28">
                <PackagePicker menu={menu} />
            </div>
        </section>
    );
};

const Dishes = ({ items }) => {
    const singles = items?.filter(item => item.category !== 'paket') ?? [];
    const lowest = singles.reduce((min, item) => Math.min(min, item.price), Infinity);
    const byId = new Map(singles.map(item => [item.id, item]));

    return (
        <section className="wrap py-20 md:py-28">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
                <div>
                    <h2 className="text-3xl md:text-5xl">Boleh campur menu satuan</h2>
                    <p className="mt-4 min-h-7 max-w-xl text-lg leading-7 text-ink-2">
                        {items ? `${singles.length} pilihan nasi, lauk, sambel dan kue, mulai ${formatCurrency(lowest)} per porsi.` : null}
                    </p>
                </div>
                <PageLink to="/menu" className="btn btn-quiet">Lihat semua menu</PageLink>
            </div>
            <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-12 md:gap-x-6 md:gap-y-10">
                {SHOWN_DISHES.map(({ id, span }) => {
                    const item = byId.get(id);
                    return (
                        <li key={id} className={`relative ${span}`}>
                            <div className="aspect-square overflow-hidden rounded-xl bg-surface md:aspect-auto md:h-[26rem]">
                                {item ? <img src={item.img} alt="" loading="lazy" decoding="async" className="size-full object-cover" /> : null}
                            </div>
                            <div className="mt-3 flex min-h-6 flex-col justify-between gap-x-4 leading-6 sm:flex-row">
                                {item ? (
                                    <>
                                        <PageLink to={orderLink(id)} aria-label={`Pesan ${item.name}`} className="font-semibold underline-offset-4 after:absolute after:inset-0 after:rounded-xl hover:underline">{item.name}</PageLink>
                                        <p className="text-ink-2 tabular-nums">{formatCurrency(item.price)}</p>
                                    </>
                                ) : null}
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
};

/** From order to event. The line is drawn as the visitor scrolls through the days. */
const Timeline = ({ ready }) => {
    const root = useRef(null);

    useGSAP(() => {
        if (prefersCalm()) return;
        const media = gsap.matchMedia();
        const draw = (axis) => () => {
            gsap.from('[data-line]', {
                [axis]: 0,
                ease: 'none',
                scrollTrigger: { trigger: '[data-days]', start: 'top 80%', end: axis === 'scaleX' ? 'top 35%' : 'bottom 60%', scrub: 0.4 },
            });
        };
        media.add('(width >= 48rem)', draw('scaleX'));
        media.add('(width < 48rem)', draw('scaleY'));
    }, { scope: root });

    // The page grows when the menu arrives, so the scroll positions have to be measured again.
    useGSAP(() => { if (ready) ScrollTrigger.refresh(); }, { dependencies: [ready] });

    return (
        <section ref={root} className="bg-surface">
            <div className="wrap py-20 md:py-28">
                <h2 className="text-3xl md:text-5xl">Dari pesan sampai acara</h2>
                <div data-days className="relative mt-12 md:mt-16">
                    <div aria-hidden="true" className="absolute top-2 bottom-0 left-0 w-0.5 bg-line md:top-0 md:right-0 md:bottom-auto md:h-0.5 md:w-auto">
                        <div data-line className="size-full origin-top bg-accent md:origin-left" />
                    </div>
                    <ol className="grid gap-12 pl-6 md:grid-cols-3 md:gap-8 md:pt-8 md:pl-0">
                        {TIMELINE.map(({ day, title, desc }) => (
                            <li key={day}>
                                <p className="text-4xl leading-none font-medium tracking-tight md:text-5xl">{day}</p>
                                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                                <p className="mt-1 max-w-xs leading-7 text-ink-2">{desc}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </section>
    );
};

export default Home;
