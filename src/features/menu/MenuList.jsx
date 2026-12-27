import React, { useMemo } from 'react';
import { ChevronRight } from 'lucide-react';
import MenuCard from '@/components/MenuCard';
import { useMenu } from './useMenu';
import MenuSkeleton from './MenuSkeleton';
import MenuError from './MenuError';
import { DEFAULT_MENU_CATEGORIES } from './menu.constants';

export default function MenuList({
  activeCategory = 'semua',
  onSelectCategory,
  sectionRefs,
  categories = DEFAULT_MENU_CATEGORIES,
  menuState,
}) {
  const internalState = useMenu();
  const { data, isLoading, isError, error, refetch } = menuState || internalState;

  const groupedData = useMemo(() => {
    if (!data) return {};
    const itemsByCategory = new Map();
    for (let i = 0; i < data.length; i++) {
      const item = data[i];
      let items = itemsByCategory.get(item.category);
      if (!items) {
        items = [];
        itemsByCategory.set(item.category, items);
      }
      items.push(item);
    }

    const result = {};
    for (let i = 1; i < categories.length; i++) {
      const cat = categories[i];
      const items = itemsByCategory.get(cat.id);
      if (items && items.length > 0) {
        result[cat.id] = { ...cat, items };
      }
    }
    return result;
  }, [data, categories]);

  const filteredData = useMemo(() => {
    if (!data) return [];
    return activeCategory === 'semua'
      ? data
      : data.filter((item) => item.category === activeCategory);
  }, [data, activeCategory]);

  if (isLoading) {
    return <MenuSkeleton count={6} />;
  }

  if (isError) {
    return (
      <MenuError
        message={error?.message || 'Gagal memuat data menu'}
        onRetry={refetch}
      />
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-ink-2">Menu belum tersedia saat ini.</p>
      </div>
    );
  }

  if (activeCategory === 'semua') {
    return (
      <div className="space-y-12">
        {Object.entries(groupedData).map(([catId, catData]) => (
          <section
            key={catId}
            ref={(el) => {
              if (sectionRefs?.current) {
                sectionRefs.current[catId] = el;
              }
            }}
            className="scroll-mt-32"
          >
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h2 className="text-xl font-medium">{catData.label}</h2>
              {onSelectCategory && (
                <button
                  type="button"
                  onClick={() => onSelectCategory(catId)}
                  aria-label={`Lihat semua ${catData.label}`}
                  className="flex h-10 items-center gap-1 rounded-lg text-sm font-medium text-ink-2 transition-colors hover:text-ink"
                >
                  Lihat semua
                  <ChevronRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {catData.items.map((item) => (
                <MenuCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {filteredData.map((item) => (
        <MenuCard key={item.id} item={item} />
      ))}
    </div>
  );
}
