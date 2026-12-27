import { describe, expect, it } from 'vitest';
import { packageName } from './package';

describe('packages', () => {
  it('splits the name into its label and main dish', () => {
    expect(packageName('Paket A - Nasi Uduk Ijo + Daging Semur')).toEqual({ label: 'Paket A', main: 'Daging Semur' });
    expect(packageName('Nasi Box')).toEqual({ label: 'Nasi Box', main: 'Nasi Box' });
  });
});
