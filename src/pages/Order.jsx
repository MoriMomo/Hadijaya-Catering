import { validateName, validatePhone } from '../utils/validation';
import {
    DEFAULT_QTY, MIN_PORTIONS, buildOrderMessage, buildWhatsAppUrl, formatCurrency,
    formatOrderDate, getOrderDateRange, isOrderDateAllowed, parseQty,
} from '../utils/order';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { Minus, Plus, Trash2 } from 'lucide-react';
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
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 px-6">
                    <div role="dialog" aria-modal="true" aria-labelledby="whatsapp-title" className="w-full max-w-sm animate-enter rounded-2xl bg-card p-6">
                        <h2 id="whatsapp-title" className="text-xl font-medium">
                            {whatsAppStatus === 'opened' ? 'Satu langkah lagi' : 'WhatsApp belum terbuka'}
                        </h2>
                        <p className="mt-2 leading-6 text-ink-2">
                            {whatsAppStatus === 'opened'
                                ? 'Tekan kirim di WhatsApp agar pesanan Anda kami terima. Tim kami akan membalas untuk konfirmasi.'
                                : 'Browser memblokir jendela baru. Buka WhatsApp lewat tombol di bawah. Pesanan Anda masih tersimpan.'}
                        </p>
                        <div className="mt-6 flex flex-col gap-2">
                            {whatsAppStatus === 'opened' && (
                                <button type="button" onClick={finishOrder} className="btn btn-primary">Sudah saya kirim</button>
                            )}
                            <a
                                href={whatsAppUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setWhatsAppStatus('opened')}
                                className={`btn ${whatsAppStatus === 'opened' ? 'btn-secondary' : 'btn-primary'}`}
                            >
                                {whatsAppStatus === 'opened' ? 'Buka WhatsApp lagi' : 'Buka WhatsApp'}
                            </a>
                            <button type="button" onClick={() => setWhatsAppStatus(null)} className="btn text-ink-2 hover:bg-raised">Kembali ke pesanan</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirmation Modal */}
            {showConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 px-6">
                    <div role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="w-full max-w-sm animate-enter rounded-2xl bg-card p-6">
                        <h2 id="confirm-title" className="text-xl font-medium">Pesanan sudah benar?</h2>
                        <dl className="mt-4 space-y-2 text-sm leading-6">
                            {[
                                ['Nama', formData.name],
                                ['WhatsApp', formData.phone],
                                ['Tanggal', formatOrderDate(selectedDate)],
                                ['Total porsi', totalPortions],
                                ['Estimasi', formatCurrency(totalPrice)],
                            ].map(([label, value]) => (
                                <div key={label} className="flex justify-between gap-6">
                                    <dt className="text-ink-2">{label}</dt>
                                    <dd className="min-w-0 text-right font-medium break-words tabular-nums">{value}</dd>
                                </div>
                            ))}
                        </dl>
                        <div className="mt-6 flex flex-col gap-2">
                            <button type="button" onClick={confirmSubmit} className="btn btn-primary">Kirim via WhatsApp</button>
                            <button type="button" onClick={() => setShowConfirm(false)} className="btn btn-secondary">Batal</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="mx-auto max-w-4xl px-6 pt-16 pb-24">
                <h1 className="text-3xl leading-[1.15] font-medium md:text-4xl">Reservasi</h1>
                <p className="mt-3 max-w-xl leading-6 text-ink-2">
                    Isi data, pilih menu, lalu kirim lewat WhatsApp. Kami membalas untuk konfirmasi ketersediaan dan harga final.
                </p>

                <form onSubmit={handleSubmit} className="mt-10 space-y-12" noValidate>
                    <div className="grid grid-cols-1 gap-x-4 gap-y-6 md:grid-cols-3">
                        <div>
                            <label htmlFor="name" className="mb-2 block text-sm font-medium">Nama lengkap</label>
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
                                className="field"
                            />
                            {errors.name && touched.name && (
                                <p id="name-error" className="mt-2 text-sm text-chili" role="alert">{errors.name}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="phone" className="mb-2 block text-sm font-medium">Nomor WhatsApp</label>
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
                                className="field tabular-nums"
                                placeholder="0812"
                            />
                            {errors.phone && touched.phone && (
                                <p id="phone-error" className="mt-2 text-sm text-chili" role="alert">{errors.phone}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="event-date" className="mb-2 block text-sm font-medium">Tanggal acara</label>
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
                                className="field"
                            />
                            <p id="event-date-help" className={`mt-2 text-sm leading-5 ${dateInvalid ? 'text-chili' : 'text-ink-2'}`} role={dateInvalid ? 'alert' : undefined}>
                                {dateInvalid
                                    ? `Pilih tanggal antara ${formatOrderDate(dateRange.min)} dan ${formatOrderDate(dateRange.max)}.`
                                    : `${formatOrderDate(selectedDate)}, paling lambat pesan H-2`}
                            </p>
                        </div>
                    </div>

                    <section id="menu-selection" className="scroll-mt-20 border-t border-line pt-10">
                        <h2 className="text-xl font-medium">Pilih menu</h2>

                        <div className="scrollbar-hide -mx-6 mt-4 flex snap-x scroll-px-6 gap-1 overflow-x-auto px-6 py-1">
                            {categories.map(cat => (
                                <button key={cat.id} type="button" onClick={() => setActiveCategory(cat.id)} aria-pressed={activeCategory === cat.id} className="chip">
                                    {cat.label}
                                </button>
                            ))}
                        </div>

                        <div className="mt-4">
                            {menuLoading ? (
                                <MenuSkeleton count={4} />
                            ) : menuError ? (
                                <MenuError message={menuErrorObj?.message || 'Gagal memuat data menu'} onRetry={refetchMenu} />
                            ) : (
                                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    {menuItems.filter(m => m.category === activeCategory).map(item => {
                                        const itemQty = orderLines.find(l => l.menuId === item.id)?.qty || 0;
                                        return (
                                            <li key={item.id} className="flex gap-4 rounded-xl border border-line bg-card p-4">
                                                <div className="size-24 shrink-0 overflow-hidden rounded-lg bg-raised">
                                                    <OptimizedImage src={item.img} fallback={item.fallbackImg} className="size-full object-cover" alt={item.name} />
                                                </div>
                                                <div className="flex min-w-0 flex-1 flex-col items-start">
                                                    <h3 className="font-medium leading-6">{item.name}</h3>
                                                    <p className="mt-1 text-sm leading-5 text-ink-2">{item.desc}</p>
                                                    <p className="mt-2 text-sm tabular-nums">
                                                        <span className="font-medium">{formatCurrency(item.price)}</span>
                                                        {item.category === 'paket' && (
                                                            <span className="text-ink-2"> · <span className="whitespace-nowrap">{MIN_PORTIONS} porsi {formatCurrency(item.price * MIN_PORTIONS)}</span></span>
                                                        )}
                                                    </p>
                                                    <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-3">
                                                        <button
                                                            type="button"
                                                            onClick={() => addToOrder(item)}
                                                            aria-label={`Tambah ${item.name} ke pesanan`}
                                                            className="btn btn-sm btn-secondary"
                                                        >
                                                            <Plus size={16} strokeWidth={1.5} aria-hidden="true" /> Tambah
                                                        </button>
                                                        {itemQty > 0 && <span className="text-sm text-ink-2 tabular-nums">{itemQty} porsi</span>}
                                                    </div>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </section>

                    <section id="order-summary" className="scroll-mt-20 border-t border-line pt-10">
                        <h2 className="text-xl font-medium">Pesanan Anda</h2>

                        {orderLines.length === 0 ? (
                            <p className="mt-3 max-w-md leading-6 text-ink-2">
                                Belum ada menu. Tambahkan dari daftar di atas, minimal {MIN_PORTIONS} porsi untuk seluruh pesanan.
                            </p>
                        ) : (
                            <ul className="mt-2 mb-16">
                                {orderLines.map((line) => {
                                    const menu = menuMap.get(Number(line.menuId));
                                    const name = menu?.name || 'item';
                                    const lineTotal = (menu?.price || 0) * (Number(line.qty) || 0);
                                    return (
                                        <li key={line.id} className="flex flex-wrap items-center gap-x-2 gap-y-3 border-b sm:gap-x-6 border-line py-4">
                                            <div className="flex min-w-0 basis-full items-center gap-4 sm:flex-1 sm:basis-0">
                                                <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-raised">
                                                    <OptimizedImage key={menu?.img} src={menu?.img} fallback={menu?.fallbackImg} className="size-full object-cover" alt="" />
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className="font-medium leading-6">{menu?.name}</h3>
                                                    <p className="text-sm text-ink-2 tabular-nums">{formatCurrency(menu?.price || 0)} per porsi</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => decrementQty(line.id)}
                                                    disabled={line.qty <= 1}
                                                    aria-label={`Kurangi jumlah ${name}`}
                                                    className="flex size-10 items-center justify-center rounded-lg text-ink-2 transition-colors hover:bg-raised hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    <Minus size={16} strokeWidth={1.5} aria-hidden="true" />
                                                </button>
                                                <input
                                                    type="text"
                                                    inputMode="numeric"
                                                    value={line.qty}
                                                    onChange={(e) => updateLine(line.id, { qty: parseQty(e.target.value) })}
                                                    onFocus={(e) => e.target.select()}
                                                    onBlur={() => { if (!Number(line.qty)) updateLine(line.id, { qty: 1 }); }}
                                                    aria-label={`Jumlah porsi ${name}`}
                                                    className="h-10 w-16 rounded-lg border border-line bg-card text-center font-medium tabular-nums"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => incrementQty(line.id)}
                                                    aria-label={`Tambah jumlah ${name}`}
                                                    className="flex size-10 items-center justify-center rounded-lg text-ink-2 transition-colors hover:bg-raised hover:text-ink"
                                                >
                                                    <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
                                                </button>
                                            </div>

                                            <p className="ml-auto text-right sm:w-28 font-medium tabular-nums">{formatCurrency(lineTotal)}</p>

                                            <button
                                                type="button"
                                                onClick={() => removeLine(line.id)}
                                                aria-label={`Hapus ${name} dari pesanan`}
                                                className="flex size-10 items-center justify-center rounded-lg text-ink-2 transition-colors hover:bg-raised hover:text-chili"
                                            >
                                                <Trash2 size={16} strokeWidth={1.5} aria-hidden="true" />
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}

                        {/* Fixed total and submit bar */}
                        <div data-order-bar={orderLines.length > 0 || undefined} className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card px-6 py-4 transition-transform duration-300 ${orderLines.length > 0 ? 'translate-y-0' : 'invisible translate-y-full'}`}>
                            <div className="mx-auto max-w-4xl">
                                {formError && <p className="mb-3 text-sm text-chili" role="alert">{formError}</p>}
                                <div className="flex items-center justify-between gap-4">
                                    <p className="tabular-nums">
                                        <span className="block text-sm text-ink-2">{totalPortions} porsi</span>
                                        <span className="text-xl font-medium">{formatCurrency(totalPrice)}</span>
                                    </p>
                                    <button type="submit" disabled={orderLines.length === 0} className="btn btn-primary">Kirim pesanan</button>
                                </div>
                            </div>
                        </div>
                    </section>
                </form>
            </div>
        </>
    );
};

export default Order;
