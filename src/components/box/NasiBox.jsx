import { artFor } from './foodArt';

// Compartments in the order the menu lists them: rice, main, side, sambal, crackers, greens.
const AREAS = ['r', 'm', 's', 'c', 'k', 'g'];
const GRID = { gridTemplateAreas: '"r r r m m m" "r r r m m m" "r r r s s s" "k k c c g g"', gridTemplateRows: 'repeat(3, minmax(0, 1fr)) minmax(0, 1.2fr)' };

/** An open nasi box from above. Only compartments whose food changes are animated. */
const NasiBox = ({ contents, label }) => (
    <div className="relative pt-5" role="group" aria-label={label}>
        <div aria-hidden="true" className="absolute inset-x-[12%] top-0 flex justify-between">
            <span className="h-10 w-1/4 rounded-t-2xl bg-pandan-deep" />
            <span className="h-10 w-1/4 rounded-t-2xl bg-pandan-deep" />
        </div>
        <ul
            style={GRID}
            className="relative grid aspect-[10/9] grid-cols-6 gap-2 rounded-3xl bg-white p-2.5 shadow-[0_10px_0_var(--color-pandan-deep)] sm:gap-3 sm:p-4"
        >
            {AREAS.map((area, i) => (
                <Compartment key={area} area={area} food={contents[i]} />
            ))}
        </ul>
    </div>
);

const Compartment = ({ area, food }) => {
    const { ground, art } = food ? artFor(food) : { ground: 'var(--color-kertas)', art: null };
    return (
        <li style={{ gridArea: area, backgroundColor: ground }} className="relative overflow-hidden rounded-xl transition-colors duration-300">
            {art ? (
                <div key={food} className="absolute inset-0 animate-serve">
                    <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden="true">{art}</svg>
                </div>
            ) : null}
            {food ? (
                <span className="absolute bottom-1.5 left-1.5 max-w-[calc(100%-0.75rem)] rounded-md bg-white px-1.5 py-1 text-[11px] leading-[1.15] font-semibold sm:bottom-2 sm:left-2 sm:px-2 sm:text-sm">{food}</span>
            ) : null}
        </li>
    );
};

export default NasiBox;
