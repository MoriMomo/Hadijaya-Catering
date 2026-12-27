import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import OptimizedImage from './OptimizedImage';

describe('OptimizedImage', () => {
    it('shows the placeholder instead of crashing when there is no image yet', () => {
        expect(renderToString(<OptimizedImage src={undefined} alt="Menu" />)).toContain('src="/images/placeholder.svg"');
        expect(renderToString(<OptimizedImage src={null} fallback={null} alt="Menu" />)).toContain('src="/images/placeholder.svg"');
    });
});
