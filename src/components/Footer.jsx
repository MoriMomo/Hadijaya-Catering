import { Link } from 'react-router-dom';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import { COMPANY_INFO } from '../constants/data';

const LINKS = [
    { label: 'Beranda', to: '/' },
    { label: 'Menu & Harga', to: '/menu' },
    { label: 'Tentang Kami', to: '/about' },
    { label: 'Reservasi', to: '/order' },
];

const ICON = { size: 16, strokeWidth: 1.5, className: 'shrink-0', 'aria-hidden': true };

const CONTACTS = [
    { icon: <Phone {...ICON} />, label: `Telepon ${COMPANY_INFO.phone}`, href: `tel:${COMPANY_INFO.phoneRaw}` },
    { icon: <MessageCircle {...ICON} />, label: `WhatsApp ${COMPANY_INFO.whatsappFormatted}`, href: `https://wa.me/${COMPANY_INFO.whatsapp}`, external: true },
    { icon: <Mail {...ICON} />, label: COMPANY_INFO.email, href: `mailto:${COMPANY_INFO.email}` },
];

const Footer = () => (
    <footer className="border-t border-line bg-raised text-sm text-ink-2">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-[2fr_1fr_2fr] md:gap-12">
            <div className="max-w-xs space-y-4 leading-6">
                <p className="text-lg font-medium text-ink">{COMPANY_INFO.name}</p>
                <p>Nasi uduk hijau, nasi box dan prasmanan untuk instansi dan keluarga di Jakarta sejak {COMPANY_INFO.sinceYear}</p>
                <p>Terdaftar di E-Order untuk pengadaan instansi</p>
            </div>

            <nav aria-label="Navigasi footer">
                <p className="mb-2 font-medium text-ink">Halaman</p>
                <ul>
                    {LINKS.map(({ label, to }) => (
                        <li key={to}>
                            <Link to={to} className="flex h-9 items-center transition-colors hover:text-ink">{label}</Link>
                        </li>
                    ))}
                </ul>
            </nav>

            <address className="not-italic">
                <p className="mb-2 font-medium text-ink">{COMPANY_INFO.legalName}</p>
                <p className="mb-2 max-w-sm leading-6">{COMPANY_INFO.address}</p>
                <ul>
                    {CONTACTS.map(({ icon, label, href, external }) => (
                        <li key={href}>
                            <a
                                href={href}
                                {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
                                className="flex h-9 items-center gap-2 tabular-nums transition-colors hover:text-ink"
                            >
                                {icon}
                                {label}
                            </a>
                        </li>
                    ))}
                </ul>
            </address>
        </div>

        <div className="mx-auto max-w-6xl px-6">
            <p className="border-t border-line py-6 text-ink-3">
            &copy; {new Date().getFullYear()} {COMPANY_INFO.name}
            </p>
        </div>
    </footer>
);

export default Footer;
