import Photo from '@/components/Photo';
import { formatCurrency } from '@/utils/order';

/** One dish: small photo, name, price and whatever action the page needs. */
export default function DishRow({ item, children }) {
  return (
    <li className="flex gap-4 border-b border-line py-5">
      <Photo key={item.id} sources={[`/thumbs/${item.id}.webp`, item.img, item.fallbackImg]} alt="" width={160} height={160} className="size-20 shrink-0 rounded-lg bg-surface object-cover" />
      <div className="min-w-0 flex-1">
        <h3 className="leading-6 font-semibold">{item.name}</h3>
        <p className="mt-0.5 text-sm leading-5 text-ink-2">{item.desc}</p>
        <div className="mt-2 flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="font-semibold tabular-nums">{item.price > 0 ? formatCurrency(item.price) : 'Hubungi kami'}</p>
          {children}
        </div>
      </div>
    </li>
  );
}
