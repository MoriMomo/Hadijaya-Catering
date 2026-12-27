export default function MenuError({ message = 'Gagal memuat data menu', onRetry }) {
  return (
    <div role="alert" className="max-w-lg rounded-2xl bg-surface p-6 text-ink">
      <p className="text-lg font-semibold">Menu belum bisa dimuat</p>
      <p className="mt-2 leading-6 text-ink-2">{message}. Periksa koneksi internet Anda, lalu coba lagi.</p>
      {onRetry ? (
        <button onClick={onRetry} type="button" className="btn btn-sm btn-dark mt-4">Coba Lagi</button>
      ) : null}
    </div>
  );
}
