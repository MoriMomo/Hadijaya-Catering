import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import MenuList from './MenuList';

describe('MenuList', () => {
  it('shows the error message with a retry button when the menu fails to load', () => {
    const html = renderToString(
      <MenuList menuState={{ data: null, isLoading: false, isError: true, error: new Error('Gagal memuat (HTTP 500)'), refetch: () => {} }} />
    );
    expect(html).toContain('Gagal memuat (HTTP 500)');
    expect(html).toContain('Coba Lagi');
  });
});
