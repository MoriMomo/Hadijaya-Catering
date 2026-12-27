import { describe, expect, it } from 'vitest';
import { setLine } from './orderDraft';
import { orderLink, parseOrderLink } from './orderLink';

const parse = (query) => parseOrderLink(new URLSearchParams(query));

describe('order links', () => {
    it('reads back what it writes', () => {
        expect(parse(orderLink(3, 50).split('?')[1])).toEqual({ menuId: 3, qty: 50 });
        expect(parse(orderLink(3).split('?')[1])).toEqual({ menuId: 3, qty: 10 });
    });

    it('ignores unusable links and portion counts', () => {
        expect(parse('')).toBeNull();
        expect(parse('menu=1.5')).toBeNull();
        for (const porsi of ['0', '-5', 'abc', '99999', '2.5']) {
            expect(parse(`menu=3&porsi=${porsi}`)).toEqual({ menuId: 3, qty: 10 });
        }
    });
});

describe('setLine', () => {
    it('adds a dish once and then replaces its portions', () => {
        const once = setLine([], 3, 10);
        expect(setLine(once, 3, 50)).toEqual([{ menuId: 3, qty: 50 }]);
        expect(setLine(once, 4, 10)).toHaveLength(2);
    });
});
