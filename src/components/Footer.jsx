import { COMPANY_INFO } from '../constants/data';
import PageLink from './PageLink';

const LINKS = [
    { label: 'Beranda', to: '/' },
    { label: 'Menu & Harga', to: '/menu' },
    { label: 'Tentang Kami', to: '/about' },
    { label: 'Pesan', to: '/order' },
];

const LINK = 'inline-flex min-h-10 items-center text-pandan underline-offset-4 hover:underline';

const Footer = () => (
    <footer className="bg-daun text-white">
        <div className="wrap grid gap-10 py-14 md:grid-cols-[1fr_auto_auto] md:gap-20">
            <div>
                <p className="font-display text-3xl font-extrabold">{COMPANY_INFO.name}</p>
                <address className="mt-3 max-w-sm leading-7 not-italic">
                    {COMPANY_INFO.legalName}<br />{COMPANY_INFO.address}
                </address>
            </div>
            <nav aria-label="Navigasi footer">
                <ul>
                    {LINKS.map(({ label, to }) => <li key={to}><PageLink to={to} className={LINK}>{label}</PageLink></li>)}
                </ul>
            </nav>
            <ul className="tabular-nums">
                <li><a href={`https://wa.me/${COMPANY_INFO.whatsapp}`} target="_blank" rel="noopener noreferrer" className={LINK}>WhatsApp {COMPANY_INFO.whatsappFormatted}</a></li>
                <li><a href={`tel:${COMPANY_INFO.phoneRaw}`} className={LINK}>Telepon {COMPANY_INFO.phone}</a></li>
                <li><a href={`mailto:${COMPANY_INFO.email}`} className={LINK}>{COMPANY_INFO.email}</a></li>
                <li className="mt-6 text-sm">&copy; {new Date().getFullYear()} {COMPANY_INFO.name}</li>
            </ul>
        </div>
    </footer>
);

export default Footer;
