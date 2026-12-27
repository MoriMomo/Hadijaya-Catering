import { useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { COMPANY_INFO } from '../constants/data';

const WhatsAppButton = () => {
    const { pathname } = useLocation();
    // The order page has a fixed action bar: sit above it, and stay out of the way on phones.
    const position = pathname === '/order' ? 'hidden md:flex bottom-28' : 'flex bottom-4 md:bottom-6';

    return (
        <a
            href={`https://wa.me/${COMPANY_INFO.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat WhatsApp"
            className={`fixed ${position} right-4 z-40 h-12 min-w-12 items-center justify-center gap-2 rounded-xl bg-ink text-sm font-medium text-card shadow-[0_8px_24px_rgba(31,27,22,0.16)] transition-colors hover:bg-ink-2 md:right-6 md:px-4`}
        >
            <MessageCircle size={20} strokeWidth={1.5} aria-hidden="true" />
            <span className="hidden md:inline">WhatsApp</span>
        </a>
    );
};

export default WhatsAppButton;
