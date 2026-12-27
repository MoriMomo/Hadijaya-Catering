import { useState } from 'react';
import NasiBox from '../components/box/NasiBox';
import PageLink from '../components/PageLink';
import Stepper from '../components/Stepper';
import { COMPANY_INFO } from '../constants/data';
import { TESTIMONIALS, TRUSTED_PARTNERS } from '../constants/testimonials';
import MenuError from '../features/menu/MenuError';
import { packageContents, packageName } from '../features/menu/package';
import { useMenu } from '../features/menu/useMenu';
import { DEFAULT_QTY, MIN_PORTIONS, formatCurrency } from '../utils/order';
import { orderLink } from '../utils/orderLink';

const PARTNERS = [...TRUSTED_PARTNERS.companies, ...TRUSTED_PARTNERS.government];
const CONFIRMED_TESTIMONIALS = TESTIMONIALS.filter(t => t.confirmed);

const TIMELINE = [
    { day: 'H-2', title: 'Pesanan masuk', desc: 'Paling lambat dua hari sebelum acara. Kami balas lewat WhatsApp untuk konfirmasi.' },
    { day: 'H-1', title: 'Kami belanja', desc: 'Bahan dibelanjakan sehari sebelum acara Anda. Tidak ada stok lama.' },
    { day: 'Hari H', title: 'Kotak siap', desc: 'Dimasak dan dikemas untuk acara Anda, dari rapat kecil sampai resepsi.' },
];

const Home = () => (
    <>
        <BoxBuilder />

        <section className="wrap py-20 md:py-28">
            <h2 className="max-w-2xl text-4xl md:text-6xl">Ini fotonya, dari dapur kami</h2>
            <div className="mt-10 grid gap-4 md:grid-cols-[5fr_7fr] md:gap-6">
                <img
                    src="/images/hadijaya/makanan/paket/paket-c-nasi-uduk-ijo-ayam-goreng.webp"
                    alt="Nasi box terbuka: nasi uduk ijo dalam daun pisang, ayam goreng serundeng, sayur, telur dan sambal"
                    width={1140} height={1050} loading="lazy" decoding="async"
                    className="aspect-[4/3] w-full rounded-3xl object-cover md:aspect-auto md:h-[30rem]"
                />
                <img
                    src="/images/hadijaya/makanan/nasi-uduk-hijau-hero.webp"
                    alt="Sepiring nasi uduk hijau dengan ayam, sambal, kerupuk, timun dan selada"
                    width={1080} height={532} loading="lazy" decoding="async"
                    className="aspect-[4/3] w-full rounded-3xl object-cover object-[60%_50%] md:aspect-auto md:h-[30rem]"
                />
            </div>
            <p className="mt-5 max-w-xl leading-7 text-daun-2">
                Hijaunya dari daun suji dan pandan. Lauk pendamping bisa berbeda dari foto, isi pastinya ada di daftar menu.
            </p>
        </section>

        <section className="bg-kunyit">
            <div className="wrap py-20 md:py-24">
                <h2 className="text-4xl md:text-6xl">Dari pesan sampai acara</h2>
                <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
                    {TIMELINE.map(({ day, title, desc }) => (
                        <li key={day}>
                            <p className="font-display text-6xl leading-none font-extrabold text-cabai-dark lg:text-7xl">{day}</p>
                            <h3 className="mt-5 text-xl font-semibold">{title}</h3>
                            <p className="mt-2 max-w-xs leading-7">{desc}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>

        <section className="wrap grid items-center gap-12 py-20 md:grid-cols-[2fr_3fr] md:gap-20 md:py-28">
            <div>
                <h2 className="text-4xl md:text-5xl">Dipercaya oleh mereka</h2>
                <p className="mt-5 max-w-sm leading-7 text-daun-2">Untuk instansi, kami terdaftar di E-Order sehingga administrasi pengadaannya sudah siap.</p>
            </div>
            <ul className="grid grid-cols-2 items-center gap-x-10 gap-y-10 sm:grid-cols-4">
                {PARTNERS.map(({ name, logo }) => (
                    <li key={name} className="flex h-14 items-center justify-center">
                        <img src={logo} alt={name} loading="lazy" className="max-h-14 max-w-full object-contain" />
                    </li>
                ))}
            </ul>
        </section>

        {CONFIRMED_TESTIMONIALS.length > 0 ? (
            <section className="wrap pb-20 md:pb-28">
                <h2 className="text-4xl md:text-5xl">Kata pelanggan</h2>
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

        <section className="bg-pandan">
            <div className="wrap flex flex-col items-start gap-8 py-16 md:flex-row md:items-center md:justify-between md:py-20">
                <h2 className="max-w-xl text-4xl md:text-6xl">Butuh prasmanan? Tanya dulu saja</h2>
                <a href={`https://wa.me/${COMPANY_INFO.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn btn-dark">Tanya lewat WhatsApp</a>
            </div>
        </section>
    </>
);

/** The opening screen: pick a package, see what is in the box and what it costs. */
const BoxBuilder = () => {
    const { data, isError, refetch } = useMenu();
    const [selectedId, setSelectedId] = useState(null);
    const [qty, setQty] = useState(DEFAULT_QTY);

    const packages = data?.filter(item => item.category === 'paket') ?? [];
    const selected = packages.find(item => item.id === selectedId) ?? packages[0];
    const portions = Number(qty) || 0;

    return (
        <section className="bg-pandan">
            <div className="wrap grid gap-x-14 gap-y-8 pt-8 pb-14 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:grid-rows-[1fr_auto_auto_1fr] lg:py-10">
                <div className="lg:row-start-2">
                    <h1 className="text-[2.75rem] sm:text-6xl xl:text-7xl">Sekotak nasi uduk hijau, lengkap dengan lauknya</h1>
                    <p className="mt-5 max-w-lg text-lg leading-7">Untuk kantor dan acara keluarga, dimasak di Kebon Jeruk. Mulai {MIN_PORTIONS} porsi.</p>
                </div>

                <div className="mx-auto w-full max-w-[38rem] self-center lg:col-start-2 lg:row-span-4 lg:row-start-1">
                    <NasiBox contents={selected ? packageContents(selected.desc) : []} label={selected ? `Isi ${packageName(selected.name).label}` : 'Isi kotak'} />
                </div>

                <div className="lg:row-start-3">
                    {isError ? <MenuError onRetry={refetch} /> : (
                        <>
                            <fieldset className="min-h-[8.5rem]" aria-busy={!data}>
                                <legend className="mb-3 font-semibold">Pilih lauknya</legend>
                                <div className="grid grid-cols-2 gap-2">
                                    {packages.map(item => {
                                        const { label, main } = packageName(item.name);
                                        return (
                                            <label key={item.id} className="cursor-pointer rounded-xl bg-white/45 px-4 py-2.5 transition-colors hover:bg-white/70 has-checked:bg-daun has-checked:text-white">
                                                <input type="radio" name="paket" className="sr-only" checked={item.id === selected.id} onChange={() => setSelectedId(item.id)} aria-label={`${label}, ${main}, ${formatCurrency(item.price)} per porsi`} />
                                                <span className="block leading-6 font-semibold">{main}</span>
                                                <span className="block text-sm tabular-nums">{label}, {formatCurrency(item.price)}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </fieldset>
                            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-4">
                                <Stepper value={qty} onChange={setQty} min={MIN_PORTIONS} label="kotak" />
                                <p className="min-w-40 font-display text-4xl leading-none font-extrabold tabular-nums" aria-live="polite">
                                    {selected ? formatCurrency(selected.price * portions) : 'Memuat harga'}
                                </p>
                                <PageLink to={selected ? orderLink(selected.id, Math.max(portions, MIN_PORTIONS)) : '/order'} className="btn btn-primary max-sm:w-full">
                                    Pesan {Math.max(portions, MIN_PORTIONS)} kotak
                                </PageLink>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </section>
    );
};

export default Home;
