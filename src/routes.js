import { lazy } from 'react';

const PAGES = {
    '/': () => import('./pages/Home'),
    '/menu': () => import('./pages/Menu'),
    '/order': () => import('./pages/Order'),
    '/about': () => import('./pages/About'),
};

/** Starts downloading a page before it is opened, for example when its link is hovered. */
export const preloadPage = (path) => { PAGES[path]?.(); };

export const Home = lazy(PAGES['/']);
export const Menu = lazy(PAGES['/menu']);
export const Order = lazy(PAGES['/order']);
export const About = lazy(PAGES['/about']);
