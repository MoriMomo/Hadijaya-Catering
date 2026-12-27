import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
    { label: 'Beranda', to: '/' },
    { label: 'Menu & Harga', to: '/menu' },
    { label: 'Tentang Kami', to: '/about' },
];

const Navbar = () => {
    const [open, setOpen] = useState(false);
    const { pathname } = useLocation();
    const close = () => setOpen(false);

    const links = (className) => NAV_ITEMS.map(({ label, to }) => {
        const active = pathname === to;
        return (
            <Link
                key={to}
                to={to}
                onClick={close}
                aria-current={active ? 'page' : undefined}
                className={`${className} flex items-center rounded-lg font-medium transition-colors ${active ? 'bg-raised text-ink' : 'text-ink-2 hover:text-ink'}`}
            >
                {label}
            </Link>
        );
    });

    const orderLink = (className) => (
        <Link to="/order" onClick={close} aria-current={pathname === '/order' ? 'page' : undefined} className={`btn btn-primary ${className}`}>
            Reservasi
        </Link>
    );

    return (
        <header className="sticky top-0 z-50 border-b border-line bg-paper">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
                <Link to="/" onClick={close} className="rounded-lg">
                    {/* The logo file has a white background; multiply lets the page show through. */}
                    <img
                        src="/images/hadijaya/makanan/hadijaya-catering-logo.webp"
                        alt="Hadijaya Catering"
                        width={96}
                        height={48}
                        className="h-12 w-24 object-contain mix-blend-multiply"
                    />
                </Link>

                <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
                    {links('h-10 px-4 text-sm')}
                    {orderLink('btn-sm ml-3')}
                </nav>

                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    className="-mr-3 flex size-12 items-center justify-center rounded-lg text-ink md:hidden"
                    aria-label={open ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                    aria-expanded={open}
                    aria-controls="mobile-menu"
                >
                    {open ? <X size={24} strokeWidth={1.5} aria-hidden="true" /> : <Menu size={24} strokeWidth={1.5} aria-hidden="true" />}
                </button>
            </div>

            {open && (
                <nav id="mobile-menu" aria-label="Navigasi utama" className="absolute inset-x-0 top-full flex h-[calc(100dvh-4rem)] flex-col gap-1 overflow-y-auto bg-paper px-6 py-6 md:hidden">
                    {links('h-12 px-4 text-lg')}
                    {orderLink('mt-4')}
                </nav>
            )}
        </header>
    );
};

export default Navbar;
