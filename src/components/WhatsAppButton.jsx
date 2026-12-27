import { useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { COMPANY_INFO } from '../constants/data';

const WhatsAppButton = () => {
  const { pathname } = useLocation();
  // The order page has a fixed action bar at the bottom; sit above it.
  const position = pathname === '/order' ? 'bottom-28' : 'bottom-4 md:bottom-8';

  return (
    <a
      href={`https://wa.me/${COMPANY_INFO.whatsapp}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat WhatsApp"
      className={`fixed ${position} right-4 md:right-8 bg-[#25D366] text-white p-3 md:p-4 rounded-full shadow-2xl hover:bg-[#128C7E] transition-all hover:scale-110 z-40 flex items-center gap-2 md:gap-3 group border-2 md:border-4 border-white/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-500 focus-visible:ring-offset-2`}
    >
      <MessageCircle className="w-5 h-5 md:w-7 md:h-7" aria-hidden="true" />
      <span className="max-w-0 overflow-hidden md:group-hover:max-w-xs md:group-focus-visible:max-w-xs transition-all duration-300 ease-in-out whitespace-nowrap font-bold text-sm md:text-lg">
        Chat WhatsApp
      </span>
    </a>
  );
};

export default WhatsAppButton;
