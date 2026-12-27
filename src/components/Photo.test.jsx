import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Photo from './Photo';

describe('Photo', () => {
    it('shows the placeholder instead of crashing when there is no image yet', () => {
        expect(renderToString(<Photo sources={[undefined, null]} alt="Menu" />)).toContain('src="/images/placeholder.svg"');
    });

    it('starts with the first source that is set', () => {
        expect(renderToString(<Photo sources={[null, '/a.webp', '/b.webp']} alt="Menu" />)).toContain('src="/a.webp"');
    });
});
