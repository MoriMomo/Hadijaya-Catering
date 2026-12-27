import { useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { COMPANY_INFO } from '../constants/data';
import PageLink from './PageLink';

const NAV_ITEMS = [
    { label: 'Beranda', to: '/' },
    { label: 'Menu & Harga', to: '/menu' },
    { label: 'Tentang Kami', to: '/about' },
];

const Navbar = () => {
    const [open, setOpen] = useState(false);
    const { pathname } = useLocation();
    const close = () => setOpen(false);
    const current = (to) => (pathname === to ? 'page' : undefined);

    const links = (className) => NAV_ITEMS.map(({ label, to }) => (
        <PageLink
            key={to}
            to={to}
            onClick={close}
            aria-current={current(to)}
            className={`${className} flex items-center font-semibold text-daun-2 decoration-cabai decoration-3 underline-offset-8 transition-colors hover:text-daun aria-[current=page]:text-daun aria-[current=page]:underline`}
        >
            {label}
        </PageLink>
    ));

    const whatsApp = (className, label) => (
        <a href={`https://wa.me/${COMPANY_INFO.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="Chat WhatsApp" className={className}>
            <MessageCircle size={22} aria-hidden="true" />{label}
        </a>
    );

    return (
        <header className="sticky top-0 z-50 bg-white">
            <div className="wrap flex h-16 items-center justify-between">
                <PageLink to="/" onClick={close} className="rounded-lg">
                    <img src="/images/hadijaya/makanan/hadijaya-catering-logo.webp" alt="Hadijaya Catering" width={104} height={52} className="-ml-2 h-13 w-26 object-contain" />
                </PageLink>

                <nav className="hidden items-center gap-8 md:flex" aria-label="Navigasi utama">
                    {links('h-10')}
                    {whatsApp('flex h-10 items-center gap-2 font-semibold text-daun-2 transition-colors hover:text-daun', 'WhatsApp')}
                    <PageLink to="/order" aria-current={current('/order')} className="btn btn-sm btn-primary">Pesan</PageLink>
                </nav>

                <div className="-mr-3 flex md:hidden">
                    {whatsApp('flex size-12 items-center justify-center rounded-xl')}
                    <button
                        type="button"
                        onClick={() => setOpen(!open)}
                        className="flex size-12 items-center justify-center rounded-xl"
                        aria-label={open ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                        aria-expanded={open}
                        aria-controls="mobile-menu"
                    >
                        {open ? <X size={26} aria-hidden="true" /> : <Menu size={26} aria-hidden="true" />}
                    </button>
                </div>
            </div>

            {open ? (
                <nav id="mobile-menu" aria-label="Navigasi utama" className="absolute inset-x-0 top-full flex h-[calc(100dvh-4rem)] flex-col gap-2 overflow-y-auto bg-white px-5 py-6 md:hidden">
                    {links('h-14 font-display text-3xl font-extrabold')}
                    <PageLink to="/order" onClick={close} className="btn btn-primary mt-4">Pesan</PageLink>
                </nav>
            ) : null}
        </header>
    );
};

export default Navbar;
