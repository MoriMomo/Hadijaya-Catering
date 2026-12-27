import { useRef, useState } from 'react';
import MenuError from '../features/menu/MenuError';
import { packageName } from '../features/menu/package';
import { gsap, prefersCalm, useGSAP } from '../utils/motion';
import { DEFAULT_QTY, MIN_PORTIONS, formatCurrency, formatOrderDate, getOrderDateRange } from '../utils/order';
import { orderLink } from '../utils/orderLink';
import PageLink from './PageLink';
import Rupiah from './Rupiah';
import Stepper from './Stepper';

/** Pick a package, see the real box, and take the portions to the order page. */
const PackagePicker = ({ menu: { data, isError, error, refetch } }) => {
    const [selectedId, setSelectedId] = useState(null);
    const [qty, setQty] = useState(DEFAULT_QTY);

    if (isError) return <MenuError message={error?.message} onRetry={refetch} />;

    const packages = data?.filter(item => item.category === 'paket') ?? [];
    const selected = packages.find(item => item.id === selectedId) ?? packages[0];
    const portions = Math.max(Number(qty) || 0, MIN_PORTIONS);

    return (
        <div className="grid min-h-[17rem] gap-6 rounded-2xl border border-line bg-white p-4 text-ink shadow-[0_8px_24px_rgb(30_19_15/0.08)] md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[17rem_minmax(0,1fr)_16rem] lg:gap-8">
            <BoxPhotos packages={packages} activeId={selected?.id} />

            <fieldset className="min-w-0 self-center" aria-busy={!data}>
                <legend className="mb-3 text-lg font-semibold">Pilih lauk utamanya</legend>
                <div className="grid grid-cols-2 gap-2">
                    {packages.map(item => {
                        const { label, main } = packageName(item.name);
                        return (
                            <label key={item.id} className="cursor-pointer rounded-lg border border-line px-3 py-2.5 transition-colors hover:bg-surface has-checked:border-ink has-checked:bg-surface sm:px-4">
                                <input type="radio" name="paket" className="sr-only" checked={item.id === selected.id} onChange={() => setSelectedId(item.id)} aria-label={`${label}, ${main}, ${formatCurrency(item.price)} per porsi`} />
                                <span className="block leading-5 font-semibold">{main}</span>
                                <span className="mt-1 block text-[13px] leading-5 text-ink-2 sm:text-sm tabular-nums">{label}, {formatCurrency(item.price)}</span>
                            </label>
                        );
                    })}
                </div>
                <p className="mt-4 min-h-10 text-sm leading-5 text-ink-2">{selected?.desc}</p>
            </fieldset>

            <div className="flex flex-col justify-center gap-4 border-line md:col-span-2 md:flex-row md:items-center md:justify-between lg:col-span-1 lg:flex-col lg:items-stretch lg:justify-center lg:border-l lg:pl-8">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 lg:flex-col lg:items-start">
                    <Stepper value={qty} onChange={setQty} min={MIN_PORTIONS} label="kotak" />
                    <p className="text-2xl leading-8 font-semibold tracking-tight whitespace-nowrap tabular-nums md:text-3xl">
                        {selected ? <Rupiah value={selected.price * (Number(qty) || 0)} /> : 'Memuat harga'}
                    </p>
                </div>
                <div>
                    <PageLink to={selected ? orderLink(selected.id, portions) : '/order'} className="btn btn-primary w-full">Pesan {portions} kotak</PageLink>
                    <p className="mt-2 text-sm leading-5 text-ink-2">Untuk acara mulai {formatOrderDate(getOrderDateRange().min)}</p>
                </div>
            </div>
        </div>
    );
};

/** The four real boxes, stacked. The chosen one is wiped in over the one before it. */
const BoxPhotos = ({ packages, activeId }) => {
    const root = useRef(null);
    const previousId = useRef(undefined);

    useGSAP(() => {
        const photo = (id) => root.current.querySelector(`[data-id="${id}"]`);
        const from = previousId.current;
        if (activeId === undefined || from === activeId) return;
        previousId.current = activeId;

        gsap.set('[data-id]', { zIndex: 0 });
        if (from !== undefined) gsap.set(photo(from), { zIndex: 1, clipPath: 'inset(0% 0% 0% 0%)' });
        gsap.set(photo(activeId), { zIndex: 2 });
        if (from !== undefined && !prefersCalm()) {
            gsap.fromTo(photo(activeId), { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power3.inOut', overwrite: true });
        }
    }, { scope: root, dependencies: [activeId] });

    return (
        <figure>
            <div ref={root} className="relative isolate aspect-[4/3] overflow-hidden rounded-lg bg-surface md:aspect-[8/7]">
                {packages.map(({ id, img, name }) => (
                    <img key={id} data-id={id} src={img} alt={id === activeId ? `Kotak ${name}` : ''} decoding="async" className="absolute inset-0 size-full object-cover" />
                ))}
            </div>
            <figcaption className="mt-2 text-xs leading-4 text-ink-2">Lauk pendamping bisa berbeda dari foto</figcaption>
        </figure>
    );
};

export default PackagePicker;
