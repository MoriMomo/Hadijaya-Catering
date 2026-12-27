import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import MenuList from './MenuList';

const render = (menuState) => renderToString(<MemoryRouter><MenuList menuState={menuState} /></MemoryRouter>);

describe('MenuList', () => {
  it('shows the error message with a retry button when the menu fails to load', () => {
    const html = render({ data: null, isLoading: false, isError: true, error: new Error('Gagal memuat (HTTP 500)'), refetch: () => {} });
    expect(html).toContain('Gagal memuat (HTTP 500)');
    expect(html).toContain('Coba Lagi');
  });

  it('groups dishes by category and links each one to the order page', () => {
    const html = render({ isLoading: false, isError: false, data: [
      { id: 10, name: 'Nasi Uduk Ijo', category: 'nasi', price: 12000, desc: '' },
      { id: 30, name: 'Ayam Goreng', category: 'ayam', price: 15000, desc: '' },
    ] });
    expect(html).toContain('id="nasi"');
    expect(html).toContain('id="ayam"');
    expect(html).not.toContain('id="telur"');
    expect(html).toContain('href="/order?menu=10"');
  });
});
