import OptimizedImage from './OptimizedImage';
import { MIN_PORTIONS, formatCurrency } from '../utils/order';

const MenuCard = ({ item }) => (
    <article className="flex gap-4 rounded-xl border border-line bg-card p-4">
        <div className="size-24 shrink-0 overflow-hidden rounded-lg bg-raised">
            <OptimizedImage src={item.img} fallback={item.fallbackImg} className="size-full object-cover" alt={item.name} />
        </div>
        <div className="flex min-w-0 flex-col">
            <h3 className="font-medium leading-6">{item.name}</h3>
            <p className="mt-1 text-sm leading-5 text-ink-2">{item.desc}</p>
            <p className="mt-auto pt-2 text-sm tabular-nums">
                {item.price > 0 ? <span className="font-medium">{formatCurrency(item.price)}</span> : 'Hubungi kami'}
                {item.category === 'paket' && (
                    <span className="text-ink-2"> · <span className="whitespace-nowrap">{MIN_PORTIONS} porsi {formatCurrency(item.price * MIN_PORTIONS)}</span></span>
                )}
            </p>
        </div>
    </article>
);

export default MenuCard;
