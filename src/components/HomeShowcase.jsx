import { TESTIMONIALS, TRUSTED_PARTNERS } from '../constants/testimonials';

const PARTNERS = [...TRUSTED_PARTNERS.companies, ...TRUSTED_PARTNERS.government];

const HomeShowcase = () => {
    const testimonials = TESTIMONIALS.filter(t => t.confirmed);

    return (
        <>
            <section className="mx-auto max-w-6xl px-6 py-20 md:py-24">
                <h2 className="text-2xl font-medium">Dipercaya oleh</h2>
                <ul className="mt-10 grid grid-cols-2 items-center gap-x-10 gap-y-10 sm:grid-cols-4 md:gap-x-16">
                    {PARTNERS.map(({ name, logo }) => (
                        <li key={name} className="flex h-12 items-center">
                            <img src={logo} alt={name} loading="lazy" className="max-h-12 w-auto max-w-full object-contain mix-blend-multiply grayscale" />
                        </li>
                    ))}
                </ul>
            </section>

            {testimonials.length > 0 && (
                <section className="border-t border-line">
                    <div className="mx-auto max-w-6xl px-6 py-20 md:py-24">
                        <h2 className="text-2xl font-medium">Kata pelanggan</h2>
                        <ul className="mt-10 grid gap-10 md:grid-cols-3">
                            {testimonials.map(({ id, name, text }) => (
                                <li key={id}>
                                    <blockquote className="leading-7">{text}</blockquote>
                                    <p className="mt-4 text-sm text-ink-2">{name}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}
        </>
    );
};

export default HomeShowcase;
