import { describe, expect, it } from 'vitest';
import menu from '../../../public/data/menu.json';
import { packageContents, packageName } from './package';

describe('packages', () => {
  it('splits the name into its label and main dish', () => {
    expect(packageName('Paket A - Nasi Uduk Ijo + Daging Semur')).toEqual({ label: 'Paket A', main: 'Daging Semur' });
    expect(packageName('Nasi Box')).toEqual({ label: 'Nasi Box', main: 'Nasi Box' });
  });

  it('gives every package on the menu six compartments', () => {
    for (const item of menu.filter((m) => m.category === 'paket')) {
      expect(packageContents(item.desc)).toHaveLength(6);
    }
  });
});
