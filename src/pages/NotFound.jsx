import PageLink from '../components/PageLink';

const NotFound = () => (
    <div className="wrap flex min-h-[70vh] flex-col items-start justify-center py-16">
        <h1 className="max-w-2xl text-4xl md:text-6xl">Halaman ini tidak ada</h1>
        <p className="mt-5 max-w-md text-lg leading-7 text-ink-2">Alamatnya mungkin salah ketik atau sudah pindah.</p>
        <div className="mt-8 flex flex-wrap gap-3">
            <PageLink to="/menu" className="btn btn-primary">Lihat menu</PageLink>
            <PageLink to="/" className="btn btn-quiet">Ke beranda</PageLink>
        </div>
    </div>
);

export default NotFound;
