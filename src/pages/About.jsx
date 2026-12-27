import { COMPANY_INFO } from '../constants/data';

const CLIENTS = ['Okezone.com', 'Novell Pharma', 'DIPA Healthcare', 'LKPP', 'Matahari Mall', 'Reinovasi'];
const LINK = 'inline-flex min-h-10 items-center font-semibold underline decoration-cabai decoration-2 underline-offset-4';

const About = () => (
    <>
        <header className="bg-pandan">
            <div className="wrap grid items-end gap-10 pt-12 md:grid-cols-2 md:gap-16 md:pt-16">
                <div className="self-center md:pb-16">
                    <h1 className="text-5xl lg:text-7xl">Memasak untuk kantor dan keluarga sejak {COMPANY_INFO.sinceYear}</h1>
                    <p className="mt-5 max-w-md text-lg leading-7">Dapur kami ada di Kebon Jeruk, Jakarta Barat.</p>
                </div>
                <img
                    src="/images/hadijaya/makanan/dapur.webp"
                    alt={`Foto bersama di dapur ${COMPANY_INFO.name}`}
                    width={657} height={477} fetchPriority="high"
                    className="aspect-[4/3] w-full rounded-t-3xl object-cover object-[50%_80%]"
                />
            </div>
        </header>

        <div className="wrap grid gap-16 py-20 md:grid-cols-2 md:gap-x-16 md:gap-y-20 md:py-24">
            <section>
                <h2 className="text-4xl">Perusahaannya</h2>
                <div className="mt-5 max-w-lg space-y-4 leading-7">
                    <p>{COMPANY_INFO.legalName} melayani kantor, instansi pemerintah dan acara keluarga. Sejak 2017 kami resmi berbentuk Perseroan Terbatas, dengan Akte Pendirian No. 02 tanggal 11 Agustus 2017.</p>
                    <p>Selain katering, kami juga menyediakan alat tulis kantor dan jasa pembersihan.</p>
                </div>
            </section>
            <section>
                <h2 className="text-4xl">Visi dan misi</h2>
                <p className="mt-5 max-w-lg leading-7">Menjadi perusahaan yang profesional, dapat diandalkan serta bertanggung jawab.</p>
                <ul className="mt-4 max-w-lg list-disc space-y-2 pl-5 leading-7 marker:text-cabai">
                    <li>Senantiasa mengembangkan kesempurnaan proses bisnis untuk terus maju</li>
                    <li>Memberikan pelayanan terbaik untuk setiap klien</li>
                    <li>Menjadi rekanan yang saling memberikan manfaat dan dipercaya</li>
                </ul>
            </section>
            <section>
                <h2 className="text-4xl">Klien kami</h2>
                <ul className="mt-5 grid max-w-lg grid-cols-2 gap-x-8 gap-y-3 text-lg">
                    {CLIENTS.map(client => <li key={client}>{client}</li>)}
                </ul>
            </section>
            <section>
                <h2 className="text-4xl">Hubungi kami</h2>
                <address className="mt-5 max-w-lg leading-7 not-italic">
                    <p>{COMPANY_INFO.address}</p>
                    <ul className="mt-3 tabular-nums">
                        <li><a href={`https://wa.me/${COMPANY_INFO.whatsapp}`} target="_blank" rel="noopener noreferrer" className={LINK}>WhatsApp {COMPANY_INFO.whatsappFormatted}</a></li>
                        <li><a href={`mailto:${COMPANY_INFO.email}`} className={LINK}>{COMPANY_INFO.email}</a></li>
                    </ul>
                </address>
            </section>
        </div>
    </>
);

export default About;
