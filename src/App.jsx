import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import ErrorBoundary from './components/ErrorBoundary';

const Home = lazy(() => import('./pages/Home'));
const Menu = lazy(() => import('./pages/Menu'));
const Order = lazy(() => import('./pages/Order'));
const About = lazy(() => import('./pages/About'));

const Loader = () => (
  <p className="flex min-h-[60vh] items-center justify-center text-ink-2" role="status">Memuat halaman</p>
);

const App = () => {
  return (
    <ErrorBoundary>
      <Router>
        <div className="font-sans selection:bg-chili selection:text-white">
          <div className="flex min-h-screen flex-col">
            <Navbar />

            <main className="flex-1">
              <Suspense fallback={<Loader />}>
                <Routes>
                  {/* Customer Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/menu" element={<Menu />} />
                  <Route path="/order" element={<Order />} />
                  <Route path="/about" element={<About />} />

                  {/* Catch all - redirect to home */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </main>

            <Footer />

            <WhatsAppButton />
          </div>
        </div>
      </Router>
    </ErrorBoundary>
  );
};


export default App;
