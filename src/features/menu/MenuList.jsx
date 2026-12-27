import PageLink from '@/components/PageLink';
import { orderLink } from '@/utils/orderLink';
import DishRow from './DishRow';
import PackageRow from './PackageRow';
import MenuError from './MenuError';
import MenuSkeleton from './MenuSkeleton';
import { MENU_CATEGORIES } from './menu.constants';

export default function MenuList({ menuState: { data, isLoading, isError, error, refetch } }) {
  if (isLoading) return <MenuSkeleton count={8} />;
  if (isError) return <MenuError message={error?.message} onRetry={refetch} />;

  const byCategory = groupByCategory(data);

  return MENU_CATEGORIES.map(({ id, label }) => {
    const items = byCategory.get(id);
    const Row = id === 'paket' ? PackageRow : DishRow;
    return items ? (
      <section key={id} id={id} data-category className="mb-16 scroll-mt-36 lg:scroll-mt-24">
        <h2 className="text-2xl md:text-3xl">{label}</h2>
        <ul className="mt-3 grid gap-x-12 md:grid-cols-2">
          {items.map((item) => (
            <Row key={item.id} item={item}>
              <PageLink to={orderLink(item.id)} aria-label={`Pesan ${item.name}`} className="btn btn-sm btn-quiet">Pesan</PageLink>
            </Row>
          ))}
        </ul>
      </section>
    ) : null;
  });
}

function groupByCategory(items) {
  const groups = new Map();
  for (const item of items) {
    const group = groups.get(item.category);
    if (group) group.push(item);
    else groups.set(item.category, [item]);
  }
  return groups;
}
