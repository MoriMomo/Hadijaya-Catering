import { RotateCcw } from 'lucide-react';

export default function MenuError({ message = 'Gagal memuat data menu', onRetry }) {
  return (
    <div role="alert" className="my-8 max-w-lg rounded-xl border border-line bg-card p-6 text-ink">
      <h3 className="text-lg font-medium">Menu belum bisa dimuat</h3>
      <p className="mt-2 text-sm leading-6 text-ink-2">
        {message}. Periksa koneksi internet Anda, lalu coba lagi.
      </p>
      {onRetry && (
        <button onClick={onRetry} type="button" className="btn btn-sm btn-secondary mt-4">
          <RotateCcw size={16} strokeWidth={1.5} aria-hidden="true" />
          Coba Lagi
        </button>
      )}
    </div>
  );
}
