import { useEffect, useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Modal from '../components/Modal';
import Rupiah from '../components/Rupiah';
import Stepper from '../components/Stepper';
import { COMPANY_INFO } from '../constants/data';
import DishRow from '../features/menu/DishRow';
import { MENU_CATEGORIES } from '../features/menu/menu.constants';
import MenuError from '../features/menu/MenuError';
import MenuSkeleton from '../features/menu/MenuSkeleton';
import { useMenu } from '../features/menu/useMenu';
import {
    DEFAULT_QTY, MIN_PORTIONS, buildOrderMessage, buildWhatsAppUrl, formatCurrency,
    formatOrderDate, getOrderDateRange, isOrderDateAllowed,
} from '../utils/order';
import { gsap, prefersCalm, useGSAP } from '../utils/motion';
import { loadDraft, saveDraft, setLine } from '../utils/orderDraft';
import { parseOrderLink } from '../utils/orderLink';
import { validateName, validatePhone } from '../utils/validation';

const Order = () => {
    const { data: menuItems, isLoading: menuLoading, isError: menuError, error: menuErrorObj, refetch } = useMenu();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const linked = parseOrderLink(searchParams);

    // The saved draft, plus the dish from the link that opened this page.
    const [draft, setDraft] = useState(() => {
        const saved = loadDraft();
        if (!isOrderDateAllowed(saved.date, getOrderDateRange())) saved.date = '';
        return linked ? { ...saved, lines: setLine(saved.lines, linked.menuId, linked.qty) } : saved;
    });
    const { lines, name, phone } = draft;

    const [touched, setTouched] = useState({ name: false, phone: false });
    const [formError, setFormError] = useState('');
    const [activeCategory, setActiveCategory] = useState(MENU_CATEGORIES[0].id);
    // null | 'confirm' | 'opened' | 'blocked' (the browser refused to open WhatsApp)
    const [dialog, setDialog] = useState(null);

    useEffect(() => saveDraft(draft), [draft]);

    // The linked dish is in the draft now; drop it from the address so a reload keeps later edits.
    const hasLink = linked !== null;
    useEffect(() => {
        if (hasLink) navigate('/order', { replace: true });
    }, [hasLink, navigate]);

    // A dish that was just added slides into the order, so the tap has a visible result.
    const linesRef = useRef(null);
    const lineCount = useRef(lines.length);
    useGSAP(() => {
        const added = lines.length > lineCount.current;
        lineCount.current = lines.length;
        if (added && !prefersCalm()) gsap.from(linesRef.current.lastElementChild, { y: -12, autoAlpha: 0, duration: 0.35, clearProps: 'all' });
    }, { dependencies: [lines.length] });

    const dateRange = getOrderDateRange();
    const date = draft.date || dateRange.min;
    const dateInvalid = !isOrderDateAllowed(date, dateRange);
    const errors = { name: validateName(name), phone: validatePhone(phone) };

    const menuById = new Map(menuItems?.map(item => [item.id, item]));
    const qtyById = new Map(lines.map(line => [line.menuId, line.qty]));
    let totalPortions = 0;
    let totalPrice = 0;
    for (const { menuId, qty } of lines) {
        totalPortions += Number(qty) || 0;
        totalPrice += (Number(qty) || 0) * (menuById.get(menuId)?.price ?? 0);
    }

    const edit = (patch) => {
        setFormError('');
        setDraft(prev => ({ ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) }));
    };
    const setQty = (menuId, qty) => edit(prev => ({ lines: setLine(prev.lines, menuId, qty) }));
    const removeLine = (menuId) => edit(prev => ({ lines: prev.lines.filter(l => l.menuId !== menuId) }));

    const whatsAppUrl = buildWhatsAppUrl(COMPANY_INFO.whatsapp, buildOrderMessage({
        name: name.trim(),
        phone: phone.trim(),
        date,
        lines: lines.map(({ menuId, qty }) => ({
            name: menuById.get(menuId)?.name || 'Item',
            price: menuById.get(menuId)?.price || 0,
            qty: Number(qty) || 0,
        })),
    }));

    /** The first thing that stops the order, and the field that fixes it. */
    const findProblem = () => {
        if (lines.length === 0) return ['Tambahkan menu dulu.'];
        if (!menuItems) return ['Data menu belum termuat. Muat ulang menu lalu coba lagi.'];
        if (lines.some(l => !menuById.has(l.menuId))) return ['Ada menu yang sudah tidak tersedia. Hapus dari pesanan lalu coba lagi.'];
        if (lines.some(l => !Number(l.qty))) return ['Isi jumlah porsi untuk setiap menu.'];
        if (totalPortions < MIN_PORTIONS) return [`Minimal ${MIN_PORTIONS} porsi (gabungan semua menu).`];
        if (dateInvalid) return ['Pilih tanggal acara yang tersedia.', 'event-date'];
        if (errors.name || errors.phone) return ['Lengkapi nama dan nomor WhatsApp.', errors.name ? 'name' : 'phone'];
        return null;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const problem = findProblem();
        if (!problem) {
            setFormError('');
            setDialog('confirm');
            return;
        }
        const [message, fieldId] = problem;
        setFormError(message);
        setTouched({ name: true, phone: true });
        if (fieldId) document.getElementById(fieldId)?.focus();
    };

    const sendOrder = () => {
        // Must run directly in the click handler, otherwise browsers block the new tab.
        const opened = window.open(whatsAppUrl, '_blank');
        if (opened) opened.opener = null;
        setDialog(opened ? 'opened' : 'blocked');
    };

    const finishOrder = () => {
        setDialog(null);
        setTouched({ name: false, phone: false });
        edit({ lines: [], name: '', phone: '' });
    };

    const textField = (id, label, props) => {
        const error = touched[id] ? errors[id] : '';
        return (
            <div>
                <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
                <input
                    id={id}
                    required
                    value={draft[id]}
                    onChange={(e) => edit({ [id]: e.target.value })}
                    onBlur={() => setTouched(prev => ({ ...prev, [id]: true }))}
                    aria-describedby={error ? `${id}-error` : undefined}
                    aria-invalid={Boolean(error)}
                    className="field"
                    {...props}
                />
                {error ? <p id={`${id}-error`} className="mt-1.5 text-sm font-semibold text-accent-dark" role="alert">{error}</p> : null}
            </div>
        );
    };

    const total = (
        <p className="tabular-nums">
            <span className="mb-1 block text-sm text-ink-2">{totalPortions} porsi</span>
            <span className="text-2xl leading-none font-semibold tracking-tight whitespace-nowrap">{menuLoading ? 'Memuat harga' : <Rupiah value={totalPrice} />}</span>
        </p>
    );
    const submit = <button type="submit" disabled={menuLoading} className="btn btn-primary shrink-0 px-5">Kirim pesanan</button>;
    const problem = formError ? <p className="mb-3 text-sm font-semibold text-accent-dark" role="alert">{formError}</p> : null;

    return (
        <>
            <OrderDialog
                dialog={dialog}
                summary={[
                    ['Nama', name],
                    ['WhatsApp', phone],
                    ['Tanggal', formatOrderDate(date)],
                    ['Total porsi', totalPortions],
                    ['Estimasi', formatCurrency(totalPrice)],
                ]}
                whatsAppUrl={whatsAppUrl}
                onSend={sendOrder}
                onReopen={() => setDialog('opened')}
                onFinish={finishOrder}
                onClose={() => setDialog(null)}
            />

            <form onSubmit={handleSubmit} noValidate className="wrap grid gap-x-16 gap-y-12 pt-10 pb-24 lg:grid-cols-[minmax(0,1fr)_26rem] lg:pt-14">
                <div className="min-w-0">
                    <h1 className="text-4xl md:text-6xl">Isi pesanan Anda</h1>
                    <div className="scrollbar-hide sticky top-16 z-20 -mx-5 mt-6 flex gap-1 overflow-x-auto bg-white px-5 py-3 md:-mx-8 md:px-8 lg:mx-0 lg:flex-wrap lg:px-0">
                        {MENU_CATEGORIES.map(({ id, label }) => (
                            <button key={id} type="button" onClick={() => setActiveCategory(id)} aria-pressed={activeCategory === id} className="chip">{label}</button>
                        ))}
                    </div>
                    {menuLoading ? <div className="mt-6"><MenuSkeleton count={4} /></div> : null}
                    {menuError ? <div className="mt-6"><MenuError message={menuErrorObj?.message} onRetry={refetch} /></div> : null}
                    <ul>
                        {menuItems?.filter(item => item.category === activeCategory).map(item => (
                            <DishRow key={item.id} item={item}>
                                {qtyById.has(item.id) ? (
                                    <span className="flex h-10 items-center rounded-lg px-1 text-sm font-semibold tabular-nums">Sudah {qtyById.get(item.id) || 0} porsi</span>
                                ) : (
                                    <button type="button" onClick={() => setQty(item.id, DEFAULT_QTY)} aria-label={`Tambah ${item.name} ke pesanan`} className="btn btn-sm btn-quiet">
                                        <Plus size={16} aria-hidden="true" /> Tambah
                                    </button>
                                )}
                            </DishRow>
                        ))}
                    </ul>
                </div>

                <aside aria-label="Pesanan Anda" className="rounded-2xl bg-surface p-5 sm:p-6 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:self-start lg:scroll-pb-32 lg:overflow-y-auto lg:[scrollbar-width:none]">
                    <h2 className="text-2xl">Kotak pesanan</h2>
                    {lines.length === 0 ? (
                        <p className="mt-3 leading-6">Masih kosong. Tambahkan menu dari daftar, minimal {MIN_PORTIONS} porsi untuk seluruh pesanan.</p>
                    ) : (
                        <ul id="order-lines" ref={linesRef} className="mt-2">
                            {lines.map(({ menuId, qty }) => {
                                const item = menuById.get(menuId);
                                const label = item?.name ?? (menuItems ? 'Menu tidak tersedia' : 'Memuat menu');
                                return (
                                    <li key={menuId} className="border-b border-line py-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <h3 className="leading-6 font-semibold">{label}</h3>
                                            <button type="button" onClick={() => removeLine(menuId)} aria-label={`Hapus ${label} dari pesanan`} className="-mt-2 -mr-2 flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-white">
                                                <Trash2 size={18} aria-hidden="true" />
                                            </button>
                                        </div>
                                        <div className="mt-2 flex items-center justify-between gap-3">
                                            <Stepper value={qty} onChange={(next) => setQty(menuId, next)} label={label} />
                                            <p className="font-semibold tabular-nums">{formatCurrency((item?.price ?? 0) * (Number(qty) || 0))}</p>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    <div className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="event-date" className="mb-1.5 block text-sm font-semibold">Tanggal acara</label>
                            <input
                                type="date"
                                id="event-date"
                                required
                                value={date}
                                min={dateRange.min}
                                max={dateRange.max}
                                onChange={(e) => edit({ date: e.target.value })}
                                aria-describedby="event-date-help"
                                aria-invalid={dateInvalid}
                                className="field"
                            />
                            <p id="event-date-help" className={`mt-1.5 text-sm ${dateInvalid ? 'font-semibold text-accent-dark' : ''}`} role={dateInvalid ? 'alert' : undefined}>
                                {dateInvalid
                                    ? `Pilih tanggal antara ${formatOrderDate(dateRange.min)} dan ${formatOrderDate(dateRange.max)}.`
                                    : `${formatOrderDate(date)}. Pesan paling lambat H-2.`}
                            </p>
                        </div>
                        {textField('name', 'Nama lengkap', { type: 'text', autoComplete: 'name' })}
                        {textField('phone', 'Nomor WhatsApp', { type: 'tel', autoComplete: 'tel', placeholder: '0812' })}
                    </div>

                    <div className="sticky -bottom-6 -mx-6 mt-4 -mb-6 hidden bg-surface px-6 pt-4 pb-6 lg:block">
                        {problem}
                        <div className="flex items-end justify-between gap-4">{total}{submit}</div>
                    </div>
                </aside>

                {lines.length > 0 ? (
                    <div data-order-bar className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white px-5 py-3 md:px-8 lg:hidden">
                        {problem}
                        <div className="flex items-center justify-between gap-4">{total}{submit}</div>
                    </div>
                ) : null}
            </form>
        </>
    );
};

const OrderDialog = ({ dialog, summary, whatsAppUrl, onSend, onReopen, onFinish, onClose }) => {
    if (!dialog) return null;

    if (dialog === 'confirm') {
        return (
            <Modal key="confirm" title="Pesanan sudah benar?" onCancel={onClose}>
                <dl className="mt-4 space-y-2 leading-6">
                    {summary.map(([label, value]) => (
                        <div key={label} className="flex justify-between gap-6">
                            <dt className="text-ink-2">{label}</dt>
                            <dd className="min-w-0 text-right font-semibold break-words tabular-nums">{value}</dd>
                        </div>
                    ))}
                </dl>
                <div className="mt-6 flex flex-col gap-2">
                    <button type="button" onClick={onSend} className="btn btn-primary">Kirim lewat WhatsApp</button>
                    <button type="button" onClick={onClose} className="btn btn-quiet">Ubah pesanan</button>
                </div>
            </Modal>
        );
    }

    // The order is only sent once the customer presses send in WhatsApp.
    const opened = dialog === 'opened';
    return (
        <Modal key="whatsapp" title={opened ? 'Satu langkah lagi' : 'WhatsApp belum terbuka'} onCancel={onClose}>
            <p className="mt-3 leading-7 text-ink-2">
                {opened
                    ? 'Tekan kirim di WhatsApp agar pesanan Anda kami terima. Kami membalas untuk konfirmasi.'
                    : 'Browser memblokir jendela baru. Buka WhatsApp lewat tombol di bawah. Pesanan Anda masih tersimpan.'}
            </p>
            <div className="mt-6 flex flex-col gap-2">
                {opened ? <button type="button" onClick={onFinish} className="btn btn-primary">Sudah saya kirim</button> : null}
                <a href={whatsAppUrl} target="_blank" rel="noopener noreferrer" onClick={onReopen} className={`btn ${opened ? 'btn-quiet' : 'btn-primary'}`}>
                    {opened ? 'Buka WhatsApp lagi' : 'Buka WhatsApp'}
                </a>
                <button type="button" onClick={onClose} className="btn hover:bg-surface">Kembali ke pesanan</button>
            </div>
        </Modal>
    );
};

export default Order;
