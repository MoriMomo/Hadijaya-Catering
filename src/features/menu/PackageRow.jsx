import Photo from '@/components/Photo';
import { formatCurrency } from '@/utils/order';

/** A package: the open box gets a large photo, since its contents are what people compare. */
export default function PackageRow({ item, children }) {
  return (
    <li className="flex flex-col gap-5 py-5 sm:flex-row md:flex-col lg:flex-row">
      <Photo sources={[item.img, item.fallbackImg]} alt={`Isi ${item.name}`} width={400} height={400} className="aspect-[4/3] w-full shrink-0 rounded-xl bg-surface object-cover sm:aspect-square sm:w-52 md:aspect-[4/3] md:w-full lg:aspect-square lg:w-44" />
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="text-lg leading-6 font-semibold">{item.name}</h3>
        <p className="mt-2 text-sm leading-5 text-ink-2">{item.desc}</p>
        <div className="mt-auto flex items-center justify-between gap-4 pt-4">
          <p className="text-lg font-semibold tabular-nums">{formatCurrency(item.price)}</p>
          {children}
        </div>
      </div>
    </li>
  );
}
