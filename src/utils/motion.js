import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';

gsap.registerPlugin(useGSAP);
gsap.defaults({ ease: 'power3.out', duration: 0.5 });

/** True when the visitor asked their device for less motion. */
export const prefersCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export { gsap, useGSAP };
