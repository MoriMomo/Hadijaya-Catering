import { useEffect, useRef, useState } from 'react';
import { MENU_CATEGORIES } from '../features/menu/menu.constants';
import MenuList from '../features/menu/MenuList';
import { useMenu } from '../features/menu/useMenu';
import { MIN_PORTIONS } from '../utils/order';

/** The category currently at the top of the screen. */
function useCurrentCategory(ready) {
    const [current, setCurrent] = useState(MENU_CATEGORIES[0].id);

    useEffect(() => {
        if (!ready) return undefined;
        const sections = [...document.querySelectorAll('[data-category]')];
        const update = () => {
            const line = window.innerHeight * 0.3;
            const passed = sections.findLast(section => section.getBoundingClientRect().top <= line);
            setCurrent((passed ?? sections[0]).id);
        };
        window.addEventListener('scroll', update, { passive: true });
        return () => window.removeEventListener('scroll', update);
    }, [ready]);

    return current;
}

const Menu = () => {
    const menuState = useMenu();
    const current = useCurrentCategory(Boolean(menuState.data));
    const listRef = useRef(null);

    // On phones the categories scroll sideways; keep the current one in view.
    useEffect(() => {
        const link = listRef.current.querySelector('[aria-current="true"]');
        listRef.current.scrollTo({ left: link.parentElement.offsetLeft - 20 });
    }, [current]);

    return (
        <>
            <header>
                <div className="wrap pt-12 pb-4 md:pt-20 md:pb-8">
                    <h1 className="text-4xl md:text-6xl">Menu dan harga</h1>
                    <p className="mt-4 max-w-xl text-lg leading-7 text-ink-2">Harga per porsi. Minimal {MIN_PORTIONS} porsi untuk seluruh pesanan, boleh campur menu.</p>
                </div>
            </header>

            <div className="wrap lg:grid lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-14">
                <nav aria-label="Kategori menu" className="sticky top-16 z-30 -mx-5 bg-white md:-mx-8 lg:mx-0 lg:self-start">
                    <ul ref={listRef} className="scrollbar-hide relative flex gap-1 overflow-x-auto px-5 py-3 md:px-8 lg:flex-col lg:px-0 lg:py-12">
                        {MENU_CATEGORIES.map(({ id, label }) => (
                            <li key={id} className="shrink-0">
                                <a href={`#${id}`} aria-current={current === id} className="chip lg:w-full">{label}</a>
                            </li>
                        ))}
                    </ul>
                </nav>
                <div className="pt-8 pb-10 lg:pt-12">
                    <MenuList menuState={menuState} />
                </div>
            </div>
        </>
    );
};

export default Menu;
