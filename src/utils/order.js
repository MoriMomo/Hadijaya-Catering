export const MIN_PORTIONS = 10;
export const DEFAULT_QTY = 10;

const MIN_LEAD_DAYS = 2; // H-2
const SELECTABLE_DAYS = 30;

// toISOString() would give the UTC day, which is still "yesterday" before 07:00 in Jakarta.
export const toLocalISODate = (date) => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
};

const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

export const getOrderDateRange = (today = new Date()) => ({
    min: toLocalISODate(addDays(today, MIN_LEAD_DAYS)),
    max: toLocalISODate(addDays(today, MIN_LEAD_DAYS + SELECTABLE_DAYS - 1)),
});

export const isOrderDateAllowed = (iso, { min, max }) => Boolean(iso) && iso >= min && iso <= max;

export const formatOrderDate = (iso) => {
    if (!iso) return '';
    const [year, month, day] = iso.split('-').map(Number);
    return new Date(year, month - 1, day).toLocaleDateString('id-ID', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
};

export const formatCurrency = (amount) => new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
}).format(amount);

// '' is allowed so the field can be cleared while typing.
export const parseQty = (value) => {
    const digits = String(value).replace(/\D/g, '').slice(0, 4);
    return digits === '' ? '' : Number(digits);
};

export const buildOrderMessage = ({ name, phone, date, lines }) => {
    const totalPortions = lines.reduce((sum, line) => sum + line.qty, 0);
    const totalPrice = lines.reduce((sum, line) => sum + line.qty * line.price, 0);

    return [
        'Halo Hadijaya Catering,',
        '',
        'Saya ingin memesan untuk:',
        `- Nama: ${name}`,
        `- No HP: ${phone}`,
        `- Tanggal: ${formatOrderDate(date)}`,
        '',
        'Daftar Pesanan:',
        ...lines.map(line => `- ${line.name}: ${line.qty} porsi @ ${formatCurrency(line.price)} = ${formatCurrency(line.qty * line.price)}`),
        '',
        `Total porsi: ${totalPortions}`,
        `Estimasi Total: ${formatCurrency(totalPrice)}`,
        '',
        'Mohon konfirmasi ketersediaan dan harga final. Terima kasih.',
    ].join('\n');
};

export const buildWhatsAppUrl = (number, message) => `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
