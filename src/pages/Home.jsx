import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { COMPANY_INFO } from '../constants/data';
import { useMenu, MenuError } from '@/features/menu';
import HomeShowcase from '../components/HomeShowcase';
import OptimizedImage from '../components/OptimizedImage';
import { MIN_PORTIONS, formatCurrency } from '../utils/order';

const REASONS = [
    { title: 'Rapat kecil sampai resepsi', desc: 'Nasi box untuk rapat kantor, prasmanan untuk acara besar instansi dan resepsi.' },
    { title: 'Belanja H-1', desc: 'Bahan dibelanjakan sehari sebelum acara Anda. Tidak ada stok lama.' },
    { title: 'Terdaftar di E-Order', desc: 'Administrasi untuk pengadaan instansi pemerintah sudah siap.' },
];

const Home = () => {
    const { data, isError, refetch } = useMenu();
    const packages = data?.filter(item => item.category === 'paket') ?? [];

    return (
        <>
            <Helmet>
                <title>Hadijaya Catering - Nasi uduk hijau dan nasi box di Jakarta</title>
            </Helmet>

            <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 pt-10 pb-16 md:min-h-[min(44rem,calc(100dvh-4rem))] md:grid-cols-[5fr_6fr] md:gap-16 md:py-16">
                <div className="animate-enter">
                    <h1 className="text-4xl leading-[1.08] font-medium tracking-[-0.02em] text-balance lg:text-[56px]">
                        Nasi uduk hijau untuk kantor dan acara keluarga
                    </h1>
                    <p className="mt-6 max-w-md text-lg leading-7 text-ink-2">
                        Nasi box dan prasmanan dari dapur kami di Kebon Jeruk. Mulai {MIN_PORTIONS} porsi, pesan paling lambat H-2.
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link to="/order" className="btn btn-primary">Pesan sekarang</Link>
                        <Link to="/menu" className="btn btn-secondary">Lihat menu</Link>
                    </div>
                </div>
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-raised md:aspect-auto md:h-full md:max-h-[34rem]">
                    <OptimizedImage
                        src="/images/hadijaya/makanan/jumbotron-dish.webp"
                        className="size-full object-cover object-[45%_100%]"
                        alt="Sepiring nasi uduk hijau dengan ayam, sambal, kerupuk, timun dan selada, di samping besek Hadijaya Catering"
                        priority
                    />
                </div>
            </section>

            <section className="bg-leaf text-leaf-ink">
                <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-2 md:gap-16 md:py-24">
                    <figure className="md:sticky md:top-24 md:self-start">
                        <div className="aspect-[38/35] overflow-hidden rounded-2xl">
                            <OptimizedImage
                                src="/images/hadijaya/makanan/paket/paket-c-nasi-uduk-ijo-ayam-goreng.webp"
                                className="size-full object-cover"
                                alt="Nasi box terbuka: nasi uduk ijo dalam daun pisang, ayam goreng serundeng, sayur, telur dan sambal"
                            />
                        </div>
                        <figcaption className="mt-4 text-sm leading-5 text-leaf-ink-2">
                            Nasi uduk ijo dan ayam goreng. Lauk pendamping bisa berbeda dari foto.
                        </figcaption>
                    </figure>

                    <div>
                        <h2 className="text-3xl leading-[1.15] font-medium text-balance md:text-4xl">Satu kotak, sudah lengkap</h2>
                        {isError ? (
                            <MenuError onRetry={refetch} />
                        ) : (
                            <ul className="mt-8 min-h-[34rem] border-t border-leaf-line sm:min-h-[30rem]" aria-busy={!data}>
                                {packages.map(({ id, name, desc, price }) => (
                                    <li key={id} className="border-b border-leaf-line py-6">
                                        <h3 className="text-lg leading-6 font-medium">{name}</h3>
                                        <p className="mt-2 text-sm leading-5 text-leaf-ink-2">{desc}</p>
                                        <p className="mt-3 text-sm tabular-nums">
                                            <span className="font-medium">{formatCurrency(price)} per porsi</span>
                                            <span className="text-leaf-ink-2"> · {MIN_PORTIONS} porsi {formatCurrency(price * MIN_PORTIONS)}</span>
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <Link to="/menu" className="btn mt-8 bg-leaf-ink text-leaf hover:bg-white">Lihat semua menu</Link>
                    </div>
                </div>
            </section>

            <HomeShowcase />

            <section className="border-t border-line">
                <div className="mx-auto max-w-6xl px-6 py-20 md:py-24">
                    <h2 className="text-2xl font-medium">Cara dapur kami bekerja</h2>
                    <dl className="mt-10 grid gap-10 md:grid-cols-3">
                        {REASONS.map(({ title, desc }) => (
                            <div key={title}>
                                <dt className="text-lg font-medium">{title}</dt>
                                <dd className="mt-2 max-w-xs leading-6 text-ink-2">{desc}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <section className="border-t border-line">
                <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-20 md:flex-row md:items-center md:justify-between md:py-24">
                    <div className="max-w-xl">
                        <h2 className="text-3xl leading-[1.15] font-medium text-balance md:text-4xl">Punya tanggal acara?</h2>
                        <p className="mt-4 text-lg leading-7 text-ink-2">
                            Susun pesanan dan lihat totalnya langsung, atau tanya dulu soal menu dan prasmanan.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Link to="/order" className="btn btn-primary">Pesan sekarang</Link>
                        <a href={`https://wa.me/${COMPANY_INFO.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                            Tanya via WhatsApp
                        </a>
                    </div>
                </div>
            </section>
        </>
    );
};

export default Home;
