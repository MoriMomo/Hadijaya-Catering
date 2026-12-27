import { Minus, Plus } from 'lucide-react';
import { parseQty } from '../utils/order';

const BUTTON = 'flex size-11 items-center justify-center rounded-md transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent';

/** Portion count that can be stepped or typed. */
const Stepper = ({ value, onChange, min = 1, label }) => {
    const qty = Number(value) || 0;
    return (
        <div className="inline-flex items-center rounded-lg border border-line bg-white">
            <button type="button" onClick={() => onChange(qty - 1)} disabled={qty <= min} aria-label={`Kurangi ${label}`} className={BUTTON}>
                <Minus size={18} aria-hidden="true" />
            </button>
            <input
                type="text"
                inputMode="numeric"
                value={value}
                onChange={(e) => onChange(parseQty(e.target.value))}
                onFocus={(e) => e.target.select()}
                onBlur={() => { if (qty < min) onChange(min); }}
                aria-label={`Jumlah porsi ${label}`}
                className="h-11 w-14 rounded-md text-center font-semibold tabular-nums"
            />
            <button type="button" onClick={() => onChange(Math.min(9999, qty + 1))} aria-label={`Tambah ${label}`} className={BUTTON}>
                <Plus size={18} aria-hidden="true" />
            </button>
        </div>
    );
};

export default Stepper;
