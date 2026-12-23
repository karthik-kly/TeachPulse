import { useEffect } from 'react';
import { Outlet, useLocation, useSearchParams } from 'react-router-dom';
import Footer from '../components/Footer.jsx';
import Navbar from '../components/Navbar.jsx';

export default function MainLayout() {
  const { pathname } = useLocation();
  const page = useSearchParams()[0].get('page');
  // Braces matter: newer browsers return a promise from scrollTo, which React would treat as cleanup.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, page]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1"><Outlet /></main>
      <Footer />
    </div>
  );
}
