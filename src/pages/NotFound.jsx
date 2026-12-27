import PageLink from '../components/PageLink';

const NotFound = () => (
    <div className="wrap flex min-h-[70vh] flex-col items-start justify-center py-16">
        <h1 className="max-w-2xl text-5xl md:text-7xl">Kotak ini kosong</h1>
        <p className="mt-5 max-w-md text-lg leading-7 text-daun-2">Halaman yang Anda buka tidak ada atau sudah pindah.</p>
        <div className="mt-8 flex flex-wrap gap-3">
            <PageLink to="/menu" className="btn btn-primary">Lihat menu</PageLink>
            <PageLink to="/" className="btn btn-quiet">Ke beranda</PageLink>
        </div>
    </div>
);

export default NotFound;
