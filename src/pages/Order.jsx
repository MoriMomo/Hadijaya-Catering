import { validateName, validatePhone } from '../utils/validation';
import {
    DEFAULT_QTY, MIN_PORTIONS, buildOrderMessage, buildWhatsAppUrl, formatCurrency,
    formatOrderDate, getOrderDateRange, isOrderDateAllowed, parseQty,
} from '../utils/order';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { AlertCircle, Calendar, Minus, Phone, Plus, Send, User } from 'lucide-react';
import { COMPANY_INFO } from '../constants/data';
import { useMenu, MenuError, MenuSkeleton } from '@/features/menu';
import OptimizedImage from '../components/OptimizedImage';

const Order = () => {
    const { data: menuData, isLoading: menuLoading, isError: menuError, error: menuErrorObj, refetch: refetchMenu } = useMenu();

    // Validated menu list (empty until fetch resolves) and id -> item lookup.
    const menuItems = useMemo(() => menuData || [], [menuData]);
    const menuMap = useMemo(() => new Map(menuItems.map(m => [m.id, m])), [menuItems]);

    const [formData, setFormData] = useState(() => {
        try {
            const saved = localStorage.getItem('hadijaya-order-draft');
            if (saved) {
                const parsed = JSON.parse(saved);
                return {
                    name: parsed.name || '',
                    phone: parsed.phone || ''
                };
            }
        } catch (e) {
            console.error('Error restoring draft:', e);
        }
        return { name: '', phone: '' };
    });
    const [errors, setErrors] = useState({ name: '', phone: '' });
    const [touched, setTouched] = useState({ name: false, phone: false });

    const [formError, setFormError] = useState('');
    // null | 'opened' | 'blocked' (the browser refused to open WhatsApp)
    const [whatsAppStatus, setWhatsAppStatus] = useState(null);
    const [showConfirm, setShowConfirm] = useState(false);
    const idCounterRef = useRef(1);

    // Initialize orderLines with lazy initializer to avoid setState in effect
    // eslint-disable-next-line react-hooks/refs
    const [orderLines, setOrderLines] = useState(() => {
        try {
            const saved = localStorage.getItem('hadijaya-order-draft');
            if (saved) {
                const parsed = JSON.parse(saved);
                idCounterRef.current = parsed.nextId || 1;
                if (parsed.lines && parsed.lines.length > 0) {
                    return parsed.lines;
                }
            }
        } catch (error) {
            console.error("Error loading saved order:", error);
            idCounterRef.current = 1;
        }
        // Return default initial value
        return [];
    });

    const handleField = (id, value) => {
        setFormData(prev => ({ ...prev, [id]: value }));
        if (touched[id]) {
            const error = id === 'name' ? validateName(value) : validatePhone(value);
            setErrors(prev => ({ ...prev, [id]: error }));
        }
    };

    const handleBlur = (id) => {
        setTouched(prev => ({ ...prev, [id]: true }));
        const value = formData[id];
        const error = id === 'name' ? validateName(value) : validatePhone(value);
        setErrors(prev => ({ ...prev, [id]: error }));
    };

    const dateRange = getOrderDateRange();
    const [selectedDate, setSelectedDate] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem('hadijaya-order-draft'))?.date;
            if (isOrderDateAllowed(saved, dateRange)) return saved;
        } catch (e) {
            console.error('Error restoring draft date:', e);
        }
        return dateRange.min;
    });
    const dateInvalid = !isOrderDateAllowed(selectedDate, dateRange);

    const [activeCategory, setActiveCategory] = useState('paket');

    const categories = [
        { id: 'paket', label: 'Paket Hemat' },
        { id: 'nasi', label: 'Nasi' },
        { id: 'ayam', label: 'Olahan Ayam' },
        { id: 'daging', label: 'Olahan Daging' },
        { id: 'tahu-tempe', label: 'Tahu & Tempe' },
        { id: 'telur', label: 'Olahan Telur' },
        { id: 'sambel', label: 'Aneka Sambal' },
        { id: 'snack', label: 'Snack & Tambahan' }
    ];

    const addToOrder = (menuItem) => {
        setFormError('');
        setOrderLines(prev => {
            const existing = prev.find(l => l.menuId === menuItem.id);
            if (existing) {
                return prev.map(l => l.menuId === menuItem.id ? { ...l, qty: (Number(l.qty) || 0) + 1 } : l);
            }
            const nextId = ++idCounterRef.current;
            return [...prev, { id: nextId, menuId: menuItem.id, qty: DEFAULT_QTY }];
        });
    };

    // Save draft to localStorage
    useEffect(() => {
        const draft = {
            lines: orderLines,
            nextId: idCounterRef.current,
            name: formData.name,
            phone: formData.phone,
            date: selectedDate
        };
        localStorage.setItem('hadijaya-order-draft', JSON.stringify(draft));
    }, [orderLines, formData, selectedDate]);

    const updateLine = (id, patch) => {
        setFormError('');
        setOrderLines(prev => prev.map(l => l.id === id ? { ...l, ...patch } : l));
    };

    const removeLine = (id) => {
        setOrderLines(prev => prev.filter(l => l.id !== id));
    };

    const incrementQty = (id) => {
        updateLine(id, { qty: Math.min(9999, (orderLines.find(l => l.id === id)?.qty || 0) + 1) });
    };

    const decrementQty = (id) => {
        const current = orderLines.find(l => l.id === id)?.qty || 0;
        if (current > 1) updateLine(id, { qty: current - 1 });
    };

    const { totalPortions, totalPrice } = useMemo(() => {
        return orderLines.reduce(
            (acc, line) => {
                const qty = Number(line.qty) || 0;
                const menu = menuMap.get(Number(line.menuId));
                return {
                    totalPortions: acc.totalPortions + qty,
                    totalPrice: acc.totalPrice + (menu?.price || 0) * qty
                };
            },
            { totalPortions: 0, totalPrice: 0 }
        );
    }, [orderLines, menuMap]);

    const whatsAppUrl = buildWhatsAppUrl(COMPANY_INFO.whatsapp, buildOrderMessage({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        date: selectedDate,
        lines: orderLines.map(l => {
            const menu = menuMap.get(Number(l.menuId));
            return { name: menu?.name || 'Item', price: menu?.price || 0, qty: Number(l.qty) || 0 };
        }),
    }));

    const handleSubmit = (e) => {
        e.preventDefault();

        const nameError = validateName(formData.name);
        const phoneError = validatePhone(formData.phone);

        if (nameError || phoneError) {
            setErrors({ name: nameError, phone: phoneError });
            setTouched({ name: true, phone: true });
            setFormError('Lengkapi nama dan nomor WhatsApp.');
            document.getElementById(nameError ? 'name' : 'phone')?.focus();
            return;
        }

        if (dateInvalid) {
            setFormError('Pilih tanggal acara yang tersedia.');
            document.getElementById('event-date')?.focus();
            return;
        }

        if (orderLines.some(l => !Number(l.qty))) {
            setFormError('Isi jumlah porsi untuk setiap menu.');
            return;
        }

        if (totalPortions < MIN_PORTIONS) {
            setFormError(`Minimal ${MIN_PORTIONS} porsi (gabungan semua menu).`);
            return;
        }

        if (orderLines.some(l => !menuMap.has(Number(l.menuId)))) {
            setFormError('Data menu belum termuat. Muat ulang menu lalu coba lagi.');
            return;
        }

        setFormError('');
        setShowConfirm(true);
    };

    const confirmSubmit = () => {
        // Must run directly in the click handler, otherwise browsers block the new tab.
        const opened = window.open(whatsAppUrl, '_blank');
        if (opened) opened.opener = null;
        setShowConfirm(false);
        setWhatsAppStatus(opened ? 'opened' : 'blocked');
    };

    const finishOrder = () => {
        setWhatsAppStatus(null);
        setOrderLines([]);
        setFormData({ name: '', phone: '' });
        setTouched({ name: false, phone: false });
        setErrors({ name: '', phone: '' });
    };

    return (
        <>
            <Helmet>
                <title>Pesan Katering - Hadijaya Catering</title>
                <meta name="description" content="Pesan katering untuk acara Anda dengan mudah. Pilih menu favorit dan tentukan tanggal pengiriman. Minimal pemesanan 2 hari sebelum acara." />
                <meta property="og:title" content="Pesan Katering - Hadijaya Catering" />
                <meta property="og:description" content="Pesan katering untuk acara Anda dengan mudah. Pilih menu favorit dan tentukan tanggal pengiriman. Minimal pemesanan 2 hari sebelum acara." />
                <meta property="og:type" content="website" />
            </Helmet>

            {/* WhatsApp hand-off: the order is only sent once the customer presses send there */}
            {whatsAppStatus && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-6">
                    <div role="dialog" aria-modal="true" aria-labelledby="whatsapp-title" className="bg-white rounded-2xl p-8 text-center max-w-sm shadow-2xl">
                        <h3 id="whatsapp-title" className="text-xl font-bold text-slate-900 mb-2">
                            {whatsAppStatus === 'opened' ? 'Satu langkah lagi' : 'WhatsApp belum terbuka'}
                        </h3>
                        <p className="text-slate-600 mb-6">
                            {whatsAppStatus === 'opened'
                                ? 'Tekan kirim di WhatsApp agar pesanan Anda kami terima. Tim kami akan membalas untuk konfirmasi.'
                                : 'Browser memblokir jendela baru. Buka WhatsApp lewat tombol di bawah. Pesanan Anda masih tersimpan.'}
                        </p>
                        <div className="flex flex-col gap-3">
                            <a
                                href={whatsAppUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setWhatsAppStatus('opened')}
                                className={`px-4 py-2 rounded-lg font-medium transition ${whatsAppStatus === 'opened' ? '!text-orange-700 hover:underline' : 'bg-orange-600 !text-white hover:bg-orange-700'}`}
                            >
                                {whatsAppStatus === 'opened' ? 'Buka WhatsApp lagi' : 'Buka WhatsApp'}
                            </a>
                            {whatsAppStatus === 'opened' && (
                                <button
                                    type="button"
                                    onClick={finishOrder}
                                    className="px-4 py-2 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition"
                                >
                                    Sudah saya kirim
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => setWhatsAppStatus(null)}
                                className="px-4 py-2 text-slate-600 rounded-lg font-medium hover:bg-slate-100 transition"
                            >
                                Kembali ke pesanan
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirmation Modal */}
            {showConfirm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-6">
                    <div className="bg-white rounded-2xl p-8 max-w-sm shadow-2xl">
                        <h3 className="text-lg font-bold text-slate-900 mb-4">Konfirmasi Pesanan</h3>
                        <p className="text-slate-600 mb-2"><strong>Nama:</strong> {formData.name}</p>
                        <p className="text-slate-600 mb-2"><strong>No. WhatsApp:</strong> {formData.phone}</p>
                        <p className="text-slate-600 mb-2"><strong>Tanggal:</strong> {formatOrderDate(selectedDate)}</p>
                        <p className="text-slate-600 mb-4"><strong>Total Porsi:</strong> {totalPortions}</p>
                        <p className="text-lg font-bold text-orange-700 mb-6">Estimasi: {formatCurrency(totalPrice)}</p>
                        <p className="text-sm text-slate-500 mb-6">Apakah pesanan Anda sudah benar?</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowConfirm(false)}
                                className="flex-1 px-4 py-2 bg-slate-600 text-white rounded-lg font-medium hover:bg-slate-700 transition"
                            >
                                Batal
                            </button>
                            <button
                                onClick={confirmSubmit}
                                className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition"
                            >
                                Kirim via WhatsApp
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="pt-12 pb-24 bg-white min-h-screen animate-fade-in">
                <div className="max-w-3xl mx-auto px-6">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-serif font-bold text-slate-900">Reservasi Pesanan</h2>
                        <p className="text-slate-500 mt-4 font-light">Isi formulir dan daftar pesanan. Tim kami akan menghubungi via WhatsApp untuk konfirmasi.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-slate-200/60 space-y-8" noValidate>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Name Field */}
                            <div className="space-y-2">
                                <label htmlFor="name" className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                                    <User className="w-4 h-4" /> Nama Lengkap
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    required
                                    value={formData.name}
                                    onChange={(e) => handleField('name', e.target.value)}
                                    onBlur={() => handleBlur('name')}
                                    aria-describedby={errors.name ? 'name-error' : undefined}
                                    aria-invalid={!!errors.name}
                                    autoComplete="name"
                                    className={`w-full bg-slate-50 border-0 border-b-2 ${errors.name && touched.name ? 'border-red-500' : 'border-slate-200'} px-4 py-3 text-slate-900 focus:ring-0 focus:border-orange-500 transition placeholder-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500`}
                                    placeholder="Nama Anda"
                                />
                                {errors.name && touched.name && (
                                    <p id="name-error" className="text-red-500 text-xs flex items-center gap-1" role="alert">
                                        <AlertCircle className="w-3 h-3" /> {errors.name}
                                    </p>
                                )}
                            </div>

                            {/* Phone Field */}
                            <div className="space-y-2">
                                <label htmlFor="phone" className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                                    <Phone className="w-4 h-4" /> Nomor WhatsApp
                                </label>
                                <input
                                    type="tel"
                                    id="phone"
                                    required
                                    value={formData.phone}
                                    onChange={(e) => handleField('phone', e.target.value)}
                                    onBlur={() => handleBlur('phone')}
                                    aria-describedby={errors.phone ? 'phone-error' : undefined}
                                    aria-invalid={!!errors.phone}
                                    autoComplete="tel"
                                    className={`w-full bg-slate-50 border-0 border-b-2 ${errors.phone && touched.phone ? 'border-red-500' : 'border-slate-200'} px-4 py-3 text-slate-900 focus:ring-0 focus:border-orange-500 transition placeholder-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500`}
                                    placeholder="0812..."
                                />
                                {errors.phone && touched.phone && (
                                    <p id="phone-error" className="text-red-500 text-xs flex items-center gap-1" role="alert">
                                        <AlertCircle className="w-3 h-3" /> {errors.phone}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Date Picker */}
                        <div className="space-y-2">
                            <label htmlFor="event-date" className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                                <Calendar className="w-4 h-4" /> Tanggal Acara
                            </label>
                            <input
                                type="date"
                                id="event-date"
                                required
                                value={selectedDate}
                                min={dateRange.min}
                                max={dateRange.max}
                                onChange={(e) => { setSelectedDate(e.target.value); setFormError(''); }}
                                aria-describedby="event-date-help"
                                aria-invalid={dateInvalid}
                                className={`w-full bg-slate-50 border-0 border-b-2 ${dateInvalid ? 'border-red-500' : 'border-slate-200'} px-4 py-3 text-slate-900 focus:border-orange-500 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500`}
                            />
                            <p id="event-date-help" className={`text-xs ${dateInvalid ? 'text-red-500' : 'text-slate-500'}`} role={dateInvalid ? 'alert' : undefined}>
                                {dateInvalid
                                    ? `Pilih tanggal antara ${formatOrderDate(dateRange.min)} dan ${formatOrderDate(dateRange.max)}.`
                                    : `${formatOrderDate(selectedDate)}. Pemesanan minimal H-2.`}
                            </p>
                        </div>

                        {/* Menu Selection Section */}
                        <div id="menu-selection" className="space-y-8 animate-fade-in scroll-mt-24">
                            <div>
                                <h3 className="text-xl font-bold font-serif text-slate-900 mb-6 flex items-center gap-2">
                                    <span className="bg-orange-600 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm">1</span>
                                    Pilih Menu Favorit
                                </h3>

                                {/* Categories Tabs */}
                                <div className="flex overflow-x-auto pb-4 gap-2 mb-6 snap-x">
                                    {categories.map(cat => (
                                        <button
                                            key={cat.id}
                                            type="button"
                                            onClick={() => setActiveCategory(cat.id)}
                                            className={`px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition snap-start border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 ${activeCategory === cat.id
                                                ? 'bg-orange-600 text-white border-orange-600 shadow-lg scale-105'
                                                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200'
                                                }`}
                                            aria-pressed={activeCategory === cat.id}
                                        >
                                            {cat.label}
                                        </button>
                                    ))}
                                </div>

                                 {/* Menu Grid - Full Height (Page Scroll) */}
                                 {menuLoading ? (
                                     <MenuSkeleton count={4} />
                                 ) : menuError ? (
                                     <MenuError message={menuErrorObj?.message || 'Gagal memuat data menu'} onRetry={refetchMenu} />
                                 ) : (
                                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b pb-8 border-slate-100">
                                     {menuItems.filter(m => m.category === activeCategory).map(item => {
                                         const lineItem = orderLines.find(l => l.menuId === item.id);
                                         const itemQty = lineItem ? lineItem.qty : 0;
                                         return (
                                             <div key={item.id} className="bg-white border border-slate-200 p-4 rounded-xl hover:shadow-lg transition group flex gap-4 relative overflow-hidden">
                                                 {itemQty > 0 && (
                                                     <div className="absolute top-0 right-0 bg-orange-600 text-white font-bold text-[10px] px-2 py-0.5 rounded-bl-lg shadow-sm">
                                                         {itemQty} Porsi
                                                     </div>
                                                 )}

                                                 <div className="w-20 h-20 rounded-xl bg-slate-50 overflow-hidden shrink-0 border border-slate-100 flex items-center justify-center">
                                                     <OptimizedImage
                                                         src={item.img}
                                                         fallback={item.fallbackImg}
                                                         className="w-full h-full object-cover transform group-hover:scale-105 transition duration-500"
                                                         alt={item.name}
                                                     />
                                                 </div>

                                                 <div className="flex flex-col justify-between flex-grow min-w-0">
                                                     <div>
                                                         <div className="flex flex-col items-start gap-1 mb-1">
                                                             <h4 className="font-bold text-slate-900 text-sm sm:text-base leading-tight">{item.name}</h4>
                                                             <p className="text-orange-600 font-bold text-xs sm:text-sm whitespace-nowrap bg-orange-50 px-2 py-0.5 rounded-lg shrink-0">{formatCurrency(item.price)}</p>
                                                         </div>
                                                         <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed mb-3">{item.desc}</p>
                                                     </div>
                                                     <button
                                                         type="button"
                                                         onClick={() => addToOrder(item)}
                                                         aria-label={`Tambah ${item.name} ke pesanan`}
                                                         className="w-full py-2 bg-slate-900 text-white hover:bg-orange-600 rounded-lg font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-sm active:scale-98 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
                                                     >
                                                         <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Tambah ke Pesanan
                                                     </button>
                                                 </div>
                                             </div>
                                         );
                                     })}
                                 </div>
                                 )}
                            </div>
                        </div>

                        <div className="border-t-4 border-slate-100 my-10 rounded-full"></div>

                        {/* Order Cart / Summary */}
                        <div id="order-summary" className="animate-fade-in scroll-mt-24">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-bold font-serif text-slate-900 flex items-center gap-2">
                                    <span className="bg-slate-900 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm">2</span>
                                    Daftar Pesanan
                                </h3>
                                <span className="bg-orange-100 text-orange-800 text-xs font-bold px-3 py-1 rounded-full">
                                    {orderLines.length} Item
                                </span>
                            </div>

                            {orderLines.length === 0 ? (
                                <div className="text-center py-16 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center group hover:border-orange-200 transition-colors">
                                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 text-4xl group-hover:scale-110 transition-transform duration-300">🍽️</div>
                                    <p className="text-slate-900 font-bold text-lg mb-1">Daftar Pesanan Kosong</p>
                                    <p className="text-slate-500 text-sm max-w-xs mx-auto">Silakan pilih menu favorit Anda dari kategori di atas untuk mulai memesan.</p>
                                    <button
                                        type="button"
                                        onClick={() => document.getElementById('menu-selection').scrollIntoView({ behavior: 'smooth' })}
                                        className="mt-6 text-orange-600 font-bold text-sm hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
                                    >
                                        Mulai Belanja &uarr;
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-4 mb-24">
                                    {orderLines.map((line) => {
                                        const menu = menuMap.get(Number(line.menuId));
                                        const lineTotal = (menu?.price || 0) * (Number(line.qty) || 0);
                                        return (
                                            <div key={line.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex gap-4">
                                                <div className="w-16 h-16 rounded-xl bg-slate-50 overflow-hidden shrink-0 border border-slate-100 hidden sm:flex items-center justify-center">
                                                     <OptimizedImage
                                                         key={menu?.img}
                                                         src={menu?.img}
                                                         fallback={menu?.fallbackImg}
                                                         className="w-full h-full object-cover"
                                                         alt={menu?.name || 'Menu item'}
                                                     />
                                                 </div>

                                                <div className="flex-1">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <h4 className="font-bold text-slate-900 text-base leading-tight">{menu?.name}</h4>
                                                        <div className="text-right pl-2">
                                                            <div className="font-bold text-slate-900 text-sm">{formatCurrency(lineTotal)}</div>
                                                            <div className="text-[10px] text-slate-400">@ {formatCurrency(menu?.price || 0)}</div>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center justify-between mt-3">
                                                        <button
                                                            type="button"
                                                            onClick={() => removeLine(line.id)}
                                                            className="text-xs text-red-500 font-medium px-2 py-1 rounded hover:bg-red-50 transition flex items-center gap-1 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none"
                                                            aria-label={`Hapus ${menu?.name || 'item'} dari pesanan`}
                                                        >
                                                            Hapus
                                                        </button>

                                                        <div className="flex items-center gap-3 bg-slate-50 rounded-lg p-1 border border-slate-200">
                                                            <button
                                                                type="button"
                                                                onClick={() => decrementQty(line.id)}
                                                                className="w-7 h-7 flex items-center justify-center bg-white rounded shadow-sm text-slate-600 hover:text-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:text-slate-600 disabled:active:scale-100 active:scale-95 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:outline-none"
                                                                disabled={line.qty <= 1}
                                                                aria-label={`Kurangi jumlah ${menu?.name || 'item'}`}
                                                            >
                                                                <Minus className="w-3 h-3" aria-hidden="true" />
                                                            </button>
                                                            <input
                                                                type="text"
                                                                inputMode="numeric"
                                                                value={line.qty}
                                                                onChange={(e) => updateLine(line.id, { qty: parseQty(e.target.value) })}
                                                                onFocus={(e) => e.target.select()}
                                                                onBlur={() => { if (!Number(line.qty)) updateLine(line.id, { qty: 1 }); }}
                                                                aria-label={`Jumlah porsi ${menu?.name || 'item'}`}
                                                                className="w-14 h-7 bg-white rounded text-center text-sm font-bold text-slate-900 border border-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => incrementQty(line.id)}
                                                                className="w-7 h-7 flex items-center justify-center bg-white rounded shadow-sm text-slate-600 hover:text-orange-600 transition active:scale-95 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:outline-none"
                                                                aria-label={`Tambah jumlah ${menu?.name || 'item'}`}
                                                            >
                                                                <Plus className="w-3 h-3" aria-hidden="true" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Sticky Bottom Action Bar */}
                            <div className={`fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 shadow-[0_-5px_20px_rgba(0,0,0,0.05)] z-40 transition-transform duration-300 ${orderLines.length > 0 ? 'translate-y-0' : 'translate-y-full'}`}>
                                {formError && (
                                    <p className="max-w-3xl mx-auto text-red-600 text-xs mb-2 flex items-center gap-1" role="alert">
                                        <AlertCircle className="w-3 h-3 shrink-0" /> {formError}
                                    </p>
                                )}
                                <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
                                    <div className="flex flex-col">
                                        <span className="text-xs text-slate-500 font-medium">Est. Total ({totalPortions} Porsi)</span>
                                        <span className="text-xl font-bold text-slate-900">{formatCurrency(totalPrice)}</span>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={orderLines.length === 0}
                                        className="px-6 py-3 rounded-xl font-bold shadow-lg transition flex items-center gap-2 bg-orange-600 text-white hover:bg-orange-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
                                    >
                                        Kirim Pesanan <Send className="w-4 h-4" aria-hidden="true" />
                                    </button>
                                </div>
                            </div>
                        </div>

                    </form>
                </div>
            </div>
        </>
    );
};

export default Order;
