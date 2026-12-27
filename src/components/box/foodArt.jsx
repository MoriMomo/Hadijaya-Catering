// Flat drawings of what goes in a nasi box, seen from above. Each one fills a 200x200 square.
// Positions are "random" but seeded, so every visit draws the same box. Built once, at load.

function seeded(seed) {
    let s = seed;
    return (min, max) => {
        s = (s * 16807) % 2147483647;
        return Math.round((min + (s / 2147483647) * (max - min)) * 10) / 10;
    };
}

const times = (count, draw) => Array.from({ length: count }, (_, i) => draw(i));

/** Evenly spread spots with some jitter, so drawings have no holes or clumps. */
const scatter = (columns, rows, r, draw) => times(columns * rows, (i) => {
    const w = 220 / columns;
    const h = 220 / rows;
    return draw(
        Math.round((i % columns) * w - 10 + r(0, w)),
        Math.round(Math.floor(i / columns) * h - 10 + r(0, h)),
        i,
    );
});

const pick = (list, i) => list[i % list.length];

function rice() {
    const r = seeded(7);
    return {
        ground: '#a3c263',
        art: <>
            <g strokeWidth="6.5" strokeLinecap="round">
                {scatter(18, 17, r, (x, y, i) => <path key={i} d={`M${x} ${y}h9`} stroke={pick(['#dcebb5', '#c9de97', '#eaf3cf', '#b8d17d'], i * 7 + (i >> 3))} transform={`rotate(${r(0, 180)} ${x} ${y})`} />)}
            </g>
            <g stroke="#a4561c" strokeWidth="3.5" strokeLinecap="round" fill="none">
                {times(13, i => { const x = r(66, 142), y = r(56, 128); return <path key={i} d={`M${x} ${y}q7 -7 14 1`} transform={`rotate(${r(0, 180)} ${x} ${y})`} />; })}
            </g>
        </>,
    };
}

const slices = (ground, fill, grain, flecks) => () => {
    const r = seeded(23);
    return {
        ground,
        art: <>
            {[[58, 52, -18], [146, 62, 24], [64, 142, 14], [150, 150, -22], [103, 100, 6]].map(([x, y, angle], i) => (
                <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
                    <path d="M-50 -14Q-46 -36 -12 -33T40 -30Q56 -12 48 12T10 33Q-34 38 -47 18Z" fill={fill} stroke={ground} strokeWidth="5" />
                    <path d="M-32 -12Q0 -22 34 -14M-34 4Q0 -6 38 2M-28 20Q0 10 30 17" fill="none" stroke={grain} strokeWidth="4" strokeLinecap="round" />
                </g>
            ))}
            {flecks ? scatter(7, 7, r, (x, y, i) => <ellipse key={i} cx={x} cy={y} rx="5" ry="2.6" fill={pick(flecks, i)} transform={`rotate(${r(0, 180)} ${x} ${y})`} />) : null}
        </>,
    };
};

const chicken = (ground, fill, shine, flecks) => () => {
    const r = seeded(41);
    return {
        ground,
        art: <>
            {[[74, 78, 38], [132, 128, 212]].map(([x, y, angle], i) => (
                <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
                    <path d="M34 -7H78a9 9 0 0 1 9 -8q9 3 6 13q6 10 -3 15q-8 2 -12 -6H34Z" fill="#fff4dc" />
                    <path d="M-58 0C-60 -36 -22 -50 8 -38C32 -28 46 -12 50 0C46 13 32 28 8 38C-22 50 -60 36 -58 0Z" fill={fill} />
                    <path d="M-40 -12C-34 -28 -14 -33 6 -25" fill="none" stroke={shine} strokeWidth="8" strokeLinecap="round" />
                </g>
            ))}
            {scatter(11, 11, r, (x, y, i) => <path key={i} d={`M${x} ${y}q4 -5 9 0`} fill="none" stroke={pick(flecks, i)} strokeWidth="3.4" strokeLinecap="round" transform={`rotate(${r(0, 360)} ${x} ${y})`} />)}
        </>,
    };
};

function potato() {
    const r = seeded(11);
    return {
        ground: '#b3230f',
        art: scatter(6, 6, r, (x, y, i) => <rect key={i} x={x - 17} y={y - 17} width="34" height="34" rx="7" fill={pick(['#f2a73f', '#e98528', '#f6bd5c'], i)} stroke="#c73d17" strokeWidth="4" transform={`rotate(${r(0, 90)} ${x} ${y})`} />),
    };
}

function tempeh() {
    const r = seeded(17);
    return {
        ground: '#7a3d14',
        art: scatter(9, 11, r, (x, y, i) => <rect key={i} x={x - 17} y={y - 5} width="34" height="11" rx="3" fill={i % 9 === 4 ? '#d42a1b' : pick(['#dba04a', '#c4822f', '#e8b766'], i)} stroke="#7a3d14" strokeWidth="2" transform={`rotate(${r(0, 180)} ${x} ${y})`} />),
    };
}

function sambal() {
    const r = seeded(29);
    return {
        ground: '#c4210f',
        art: <>
            {scatter(8, 8, r, (x, y, i) => <circle key={`d${i}`} cx={x} cy={y} r={r(7, 16)} fill={pick(['#d93a1d', '#a81608', '#e6512b'], i)} />)}
            {scatter(6, 6, r, (x, y, i) => <path key={`m${i}`} d={`M${x} ${y}q14 -8 30 2`} fill="none" stroke={pick(['#f7b718', '#fbd15c'], i)} strokeWidth="5" strokeLinecap="round" transform={`rotate(${r(0, 180)} ${x} ${y})`} />)}
            {scatter(8, 8, r, (x, y, i) => <circle key={`s${i}`} cx={x} cy={y} r="2.4" fill="#ffe3a0" />)}
        </>,
    };
}

// A white cracker: a disc of tightly curled dough.
const cracker = (cx, cy, size) => {
    const points = times(221, i => {
        const t = i / 220;
        const angle = t * Math.PI * 2 * 3.5;
        const radius = size * (0.12 + 0.78 * t) + 5 * Math.sin(t * 150);
        return `${Math.round(cx + radius * Math.cos(angle))} ${Math.round(cy + radius * Math.sin(angle))}`;
    });
    return (
        <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r={size} fill="#fff6dd" stroke="#f7b718" strokeWidth="4" />
            <path d={`M${points.join('L')}`} fill="none" stroke="#e2c27a" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" />
        </g>
    );
};

const crackers = () => ({
    ground: '#f7b718',
    art: [[52, 48, 58], [150, 92, 62], [58, 152, 60]].map(c => cracker(...c)),
});

const greens = () => ({
    ground: '#5f9a34',
    art: <>
        <path d="M-10 210C0 150 -6 110 24 84C18 60 48 44 62 60C78 34 112 44 112 68C140 62 158 88 142 108C168 122 160 158 136 160L120 210Z" fill="#83bd45" />
        <path d="M50 210C54 160 64 120 90 84M66 150L36 128M72 128L104 118" fill="none" stroke="#b7dc7a" strokeWidth="5" strokeLinecap="round" />
        {[[146, 52, 44], [68, 118, 40], [148, 142, 46]].map(([cx, cy, size]) => (
            <g key={cx + cy}>
                <circle cx={cx} cy={cy} r={size} fill="#3b7a26" />
                <circle cx={cx} cy={cy} r={size - 5} fill="#eaf5cc" />
                {times(8, i => <ellipse key={i} cx={cx} cy={cy - size * 0.48} rx="4" ry="8" fill="#bcd98a" transform={`rotate(${i * 45} ${cx} ${cy})`} />)}
            </g>
        ))}
    </>,
});

const beef = slices('#4a1f0e', '#7d4322', '#a2683c');

// First match wins: "Kentang Sambel Goreng" is potato, not sambal.
const ART = [
    [/^nasi/i, rice()],
    [/dengdeng|dendeng/i, slices('#3a120a', '#64210f', '#87351b', ['#e6512b', '#ffe3a0', '#d42a1b'])()],
    [/ayam rendang/i, chicken('#7a3d14', '#4a2009', '#74401c', ['#a8672c', '#5a2a0d', '#c98a3f'])()],
    [/ayam/i, chicken('#f3cf72', '#c26a18', '#e79a3c', ['#e0962c', '#f7dc92', '#a9540f'])()],
    [/kentang/i, potato()],
    [/tempe|tahu/i, tempeh()],
    [/samb[ae]l/i, sambal()],
    [/kr?upuk/i, crackers()],
    [/lalapan/i, greens()],
    [/./, beef()],
];

export const artFor = (name) => ART.find(([pattern]) => pattern.test(name))[1];
