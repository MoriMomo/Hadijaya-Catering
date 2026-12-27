// "Paket A - Nasi Uduk Ijo + Daging Semur" -> { label: 'Paket A', main: 'Daging Semur' }
export function packageName(name) {
  const [label, contents = ''] = name.split(' - ');
  return { label, main: contents.split(' + ').at(-1) || label };
}

/** "Nasi Uduk Ijo, Daging Semur, Krupuk & Lalapan" -> one entry per compartment. */
export const packageContents = (desc) => desc.split(/,| & /).map((part) => part.trim()).filter(Boolean);
