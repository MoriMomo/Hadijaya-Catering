const KEY = 'hadijaya-order-draft';
const emptyDraft = () => ({ lines: [], name: '', phone: '', date: '' });

/** Adds a dish to the order, or sets its portions when it is already there. */
export const setLine = (lines, menuId, qty) => (
    lines.some(l => l.menuId === menuId)
        ? lines.map(l => (l.menuId === menuId ? { ...l, qty } : l))
        : [...lines, { menuId, qty }]
);

export function loadDraft() {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        if (!saved) return emptyDraft();
        return {
            lines: Array.isArray(saved.lines) ? saved.lines.reduce((lines, { menuId, qty }) => setLine(lines, menuId, qty), []) : [],
            name: saved.name || '',
            phone: saved.phone || '',
            date: saved.date || '',
        };
    } catch (e) {
        console.error('Error loading saved order:', e);
        return emptyDraft();
    }
}

export function saveDraft(draft) {
    try {
        localStorage.setItem(KEY, JSON.stringify(draft));
    } catch (e) {
        // Storage can be full or blocked; the order still works without a draft.
        console.error('Error saving order:', e);
    }
}
