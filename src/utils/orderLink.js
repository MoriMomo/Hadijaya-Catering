import { DEFAULT_QTY } from './order.js';

const MAX_QTY = 9999;

export const orderLink = (menuId, qty) => `/order?menu=${menuId}${qty ? `&porsi=${qty}` : ''}`;

/** Reads "?menu=3&porsi=50". Returns null when the address holds no usable order. */
export function parseOrderLink(searchParams) {
    const menuId = Number(searchParams.get('menu'));
    if (!Number.isInteger(menuId) || menuId <= 0) return null;

    const qty = Number(searchParams.get('porsi') ?? DEFAULT_QTY);
    return { menuId, qty: Number.isInteger(qty) && qty > 0 && qty <= MAX_QTY ? qty : DEFAULT_QTY };
}
