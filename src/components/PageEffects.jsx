import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { NOT_FOUND_META, PAGE_META } from '../pageMeta';

/** Keeps the tab title in step with the page, and opens new pages at the top. */
const PageEffects = () => {
    const { pathname } = useLocation();
    const isBackOrForward = useNavigationType() === 'POP';

    useEffect(() => {
        document.title = (PAGE_META[pathname] ?? NOT_FOUND_META).title;
    }, [pathname]);

    useEffect(() => {
        if (!isBackOrForward) window.scrollTo({ top: 0, behavior: 'instant' });
    }, [pathname, isBackOrForward]);

    return null;
};

export default PageEffects;
