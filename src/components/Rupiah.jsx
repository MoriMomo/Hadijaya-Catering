import { useRef } from 'react';
import { gsap, prefersCalm, useGSAP } from '../utils/motion';
import { formatCurrency } from '../utils/order';

/** A price that counts to its new value, so a change in the order is easy to notice. */
const Rupiah = ({ value }) => {
    const ref = useRef(null);
    const shown = useRef({ value });

    useGSAP(() => {
        const current = shown.current;
        if (current.value === value) return;
        if (prefersCalm()) {
            current.value = value;
            return;
        }
        const draw = () => { ref.current.textContent = formatCurrency(Math.round(current.value / 1000) * 1000); };
        draw();
        gsap.to(current, { value, duration: 0.45, overwrite: true, onUpdate: draw, onComplete: () => { ref.current.textContent = formatCurrency(value); } });
    }, { dependencies: [value] });

    return (
        <>
            <span ref={ref} aria-hidden="true">{formatCurrency(value)}</span>
            <span className="sr-only" aria-live="polite">{formatCurrency(value)}</span>
        </>
    );
};

export default Rupiah;
