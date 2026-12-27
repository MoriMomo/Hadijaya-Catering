import { useState, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { MenuList, useMenu, DEFAULT_MENU_CATEGORIES } from '@/features/menu';
import { MIN_PORTIONS } from '../utils/order';

const Menu = () => {
    const [activeCategory, setActiveCategory] = useState('semua');
    const scrollContainerRef = useRef(null);
    const sectionRefs = useRef({});
    const menuState = useMenu();
    const { data } = menuState;

    // Scroll to category section
    const scrollToCategory = (categoryId) => {
        if (categoryId === 'semua') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        const section = sectionRefs.current[categoryId];
        if (section) {
            const offset = 120; // Account for sticky nav
            const top = section.offsetTop - offset;
            window.scrollTo({ top, behavior: 'smooth' });
        }
    };

    const handleCategoryClick = (categoryId) => {
        setActiveCategory(categoryId);
        if (activeCategory === 'semua' && categoryId !== 'semua') {
            setTimeout(() => scrollToCategory(categoryId), 100);
        }
    };

    return (
        <>
            <Helmet>
                <title>Menu & Harga - Hadijaya Catering</title>
                <meta name="description" content="Lihat menu lengkap Hadijaya Catering dengan berbagai pilihan paket dan harga terjangkau" />
            </Helmet>

            <div className="pb-24">
                <header className="mx-auto max-w-6xl px-6 pt-16 pb-8">
                    <h1 className="text-3xl leading-[1.15] font-medium md:text-4xl">Menu & Harga</h1>
                    <p className="mt-3 text-ink-2">Harga per porsi. Minimal {MIN_PORTIONS} porsi untuk seluruh pesanan, boleh campur menu.</p>
                </header>

                <div className="sticky top-16 z-30 border-b border-line bg-paper">
                    <div ref={scrollContainerRef} className="scrollbar-hide mx-auto flex max-w-6xl snap-x scroll-px-6 gap-1 overflow-x-auto px-6 py-3">
                        {DEFAULT_MENU_CATEGORIES.map((cat) => {
                            const count = data ? data.filter(item => item.category === cat.id).length : null;
                            return (
                                <button key={cat.id} type="button" onClick={() => handleCategoryClick(cat.id)} aria-pressed={activeCategory === cat.id} className="chip">
                                    {cat.label}
                                    {cat.id !== 'semua' && count !== null && <span className="ml-2 tabular-nums opacity-70">{count}</span>}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="mx-auto mt-10 max-w-6xl px-6">
                    <MenuList
                        activeCategory={activeCategory}
                        onSelectCategory={setActiveCategory}
                        sectionRefs={sectionRefs}
                        menuState={menuState}
                    />
                </div>
            </div>
        </>
    );
};

export default Menu;

