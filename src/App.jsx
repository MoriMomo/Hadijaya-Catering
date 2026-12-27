import { Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import PageEffects from './components/PageEffects';
import NotFound from './pages/NotFound';
import { About, Home, Menu, Order } from './routes';

const loading = <p className="flex min-h-[60vh] items-center justify-center text-ink-2" role="status">Memuat halaman</p>;

const App = () => (
  <ErrorBoundary>
    <BrowserRouter>
      <PageEffects />
      <div className="flex min-h-screen flex-col selection:bg-accent selection:text-white">
        <Navbar />
        <main className="flex-1">
          <Suspense fallback={loading}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/menu" element={<Menu />} />
              <Route path="/order" element={<Order />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  </ErrorBoundary>
);

export default App;
