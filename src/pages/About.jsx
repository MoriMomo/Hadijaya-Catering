import React from 'react';
import { Helmet } from 'react-helmet-async';
import OptimizedImage from '../components/OptimizedImage';
import { COMPANY_INFO } from '../constants/data';

const CLIENTS = ['Okezone.com', 'Novell Pharma', 'DIPA Healthcare', 'LKPP', 'Matahari Mall', 'Reinovasi'];

const About = () => (
    <>
        <Helmet>
            <title>Tentang Kami - {COMPANY_INFO.name}</title>
            <meta
                name="description"
                content={`${COMPANY_INFO.name} memasak untuk kantor, instansi dan acara keluarga di Jakarta sejak ${COMPANY_INFO.sinceYear}.`}
            />
            <meta property="og:title" content={`Tentang Kami - ${COMPANY_INFO.name}`} />
            <meta
                property="og:description"
                content={`${COMPANY_INFO.name} memasak untuk kantor, instansi dan acara keluarga di Jakarta sejak ${COMPANY_INFO.sinceYear}.`}
            />
            <meta property="og:type" content="website" />
        </Helmet>

        <div className="mx-auto max-w-6xl px-6 pt-10 pb-24 md:pt-16">
            <section className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
                <div>
                    <h1 className="text-4xl leading-[1.08] font-medium tracking-[-0.02em] text-balance lg:text-5xl">
                        Memasak untuk kantor dan keluarga sejak {COMPANY_INFO.sinceYear}
                    </h1>
                    <div className="mt-6 max-w-lg space-y-4 leading-7 text-ink-2">
                        <p>
                            {COMPANY_INFO.legalName} melayani kantor, instansi pemerintah dan acara keluarga dari Kebon Jeruk, Jakarta Barat.
                            Sejak 2017 kami resmi berbentuk Perseroan Terbatas.
                        </p>
                        <p>Selain katering, kami juga menyediakan alat tulis kantor dan jasa pembersihan.</p>
                    </div>
                </div>
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-raised">
                    <OptimizedImage
                        src="/images/hadijaya/makanan/dapur.webp"
                        className="size-full object-cover object-[50%_80%]"
                        alt={`Foto bersama di dapur ${COMPANY_INFO.name}`}
                        priority
                    />
                </div>
            </section>

            <section className="mt-20 grid gap-10 border-t border-line pt-12 md:mt-24 md:grid-cols-2 md:gap-16">
                <div>
                    <h2 className="text-xl font-medium">Visi</h2>
                    <p className="mt-4 max-w-md leading-7 text-ink-2">Menjadi perusahaan yang profesional, dapat diandalkan serta bertanggung jawab.</p>
                </div>
                <div>
                    <h2 className="text-xl font-medium">Misi</h2>
                    <ul className="mt-4 max-w-md list-disc space-y-2 pl-5 leading-7 text-ink-2 marker:text-ink-3">
                        <li>Senantiasa mengembangkan kesempurnaan proses bisnis untuk terus maju</li>
                        <li>Memberikan pelayanan terbaik untuk setiap klien</li>
                        <li>Menjadi rekanan yang saling memberikan manfaat dan dipercaya</li>
                    </ul>
                </div>
            </section>

            <section className="mt-16 grid gap-6 border-t border-line pt-12 md:grid-cols-2 md:gap-16">
                <h2 className="text-xl font-medium">Klien kami</h2>
                <ul className="grid grid-cols-2 gap-x-8">
                    {CLIENTS.map((client) => (
                        <li key={client} className="flex h-12 items-center border-b border-line">{client}</li>
                    ))}
                </ul>
            </section>

            <section className="mt-16 grid gap-6 border-t border-line pt-12 md:grid-cols-2 md:gap-16">
                <h2 className="text-xl font-medium">Profil & kontak</h2>
                <dl className="space-y-6 leading-6">
                    <div>
                        <dt className="text-sm text-ink-2">Perusahaan</dt>
                        <dd className="mt-1">{COMPANY_INFO.legalName}</dd>
                        <dd className="text-sm text-ink-2">Akte Pendirian No. 02, 11 Agustus 2017</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-ink-2">Alamat</dt>
                        <dd className="mt-1">{COMPANY_INFO.address}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-ink-2">Telepon dan WhatsApp</dt>
                        <dd className="mt-1 tabular-nums">
                            <a href={`https://wa.me/${COMPANY_INFO.whatsapp}`} target="_blank" rel="noopener noreferrer" className="underline decoration-ink-3 underline-offset-4 hover:decoration-ink">{COMPANY_INFO.phone}</a>
                        </dd>
                    </div>
                    <div>
                        <dt className="text-sm text-ink-2">Email</dt>
                        <dd className="mt-1">
                            <a href={`mailto:${COMPANY_INFO.email}`} className="underline decoration-ink-3 underline-offset-4 hover:decoration-ink">{COMPANY_INFO.email}</a>
                        </dd>
                    </div>
                </dl>
            </section>
        </div>
    </>
);

export default About;
