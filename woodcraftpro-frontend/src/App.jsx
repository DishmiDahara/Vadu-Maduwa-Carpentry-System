import React, { useState, useEffect } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { WorkshopSettingsProvider } from './context/WorkshopSettingsContext';
import { getStoredAdminSession, clearAdminSession } from './services/api';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import CatalogPage from './pages/CatalogPage';
import ServicesPage from './pages/ServicesPage';
import GalleryPage from './pages/GalleryPage';
import FeedbackPage from './pages/FeedbackPage';
import ContactPage from './pages/ContactPage';
import CustomOrderPage from './pages/CustomOrderPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboard from './pages/AdminDashboard';

function isAdminUrlRoute() {
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return (
    path === '/admin' ||
    path.startsWith('/admin/') ||
    hash === '#admin' ||
    hash === '#/admin'
  );
}

export default function App() {
  const [adminUser, setAdminUser] = useState(() => getStoredAdminSession());
  const [activeTab, setActiveTabState] = useState(() => {
    if (isAdminUrlRoute()) {
      return getStoredAdminSession()?.token ? 'admin-dashboard' : 'admin-login';
    }
    return 'home';
  });
  const [selectedProductForQuote, setSelectedProductForQuote] = useState(null);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(false);

  const setActiveTab = (nextTab) => {
    setActiveTabState(nextTab);
    const isAdminTab = nextTab === 'admin-login' || nextTab === 'admin-dashboard';
    if (!isAdminTab && isAdminUrlRoute()) {
      window.history.replaceState(null, '', '/');
    }
  };

  useEffect(() => {
    const syncRoute = () => {
      if (isAdminUrlRoute()) {
        setActiveTabState(getStoredAdminSession()?.token ? 'admin-dashboard' : 'admin-login');
      }
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    const handleExpired = () => {
      clearAdminSession();
      setAdminUser(null);
      setSessionExpiredNotice(true);
      setActiveTabState((prev) => (prev === 'admin-dashboard' ? 'admin-login' : prev));
    };
    window.addEventListener('wadu:session-expired', handleExpired);
    return () => window.removeEventListener('wadu:session-expired', handleExpired);
  }, []);

  const handleLoginSuccess = (userData) => {
    setAdminUser(userData);
    setSessionExpiredNotice(false);
    localStorage.setItem('woodcraft_admin', JSON.stringify(userData));
  };

  const handleLogout = () => {
    clearAdminSession();
    setAdminUser(null);
    setSessionExpiredNotice(false);
    setActiveTab('home');
  };

  const handleOpenInquiryWithProduct = (product = null) => {
    setSelectedProductForQuote(product);
    setActiveTab('contact');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isCustomerPage = ['home', 'about', 'catalog', 'services', 'gallery', 'feedback', 'contact', 'custom-order'].includes(activeTab);
  const isAuthenticatedAdmin = Boolean(adminUser?.token);
  const isAdminDashboard = activeTab === 'admin-dashboard' && isAuthenticatedAdmin;

  return (
    <LanguageProvider>
      <WorkshopSettingsProvider>
        <div className={`${isAdminDashboard ? 'h-screen overflow-hidden' : 'min-h-screen'} flex flex-col bg-[#FBF8F3] text-[#2B190E] w-full`}>
          {/* Public Header Navigation (hidden inside Admin Dashboard to avoid double headers) */}
          {!isAdminDashboard && (
            <Navbar
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onOpenInquiry={() => handleOpenInquiryWithProduct(null)}
              adminUser={adminUser}
              onLogout={handleLogout}
            />
          )}

          {/* Main View Area */}
          <main className={`flex-1 w-full ${isAdminDashboard ? 'min-h-0 overflow-hidden' : ''}`}>
            {activeTab === 'home' && (
              <HomePage
                setActiveTab={setActiveTab}
                onSelectProductForQuote={handleOpenInquiryWithProduct}
                onOpenInquiry={() => handleOpenInquiryWithProduct(null)}
              />
            )}
            {activeTab === 'about' && (
              <AboutPage
                setActiveTab={setActiveTab}
                onOpenInquiry={() => handleOpenInquiryWithProduct(null)}
              />
            )}
            {activeTab === 'custom-order' && (
              <CustomOrderPage setActiveTab={setActiveTab} />
            )}
            {activeTab === 'catalog' && (
              <CatalogPage
                onSelectProductForQuote={handleOpenInquiryWithProduct}
                onOpenInquiry={() => handleOpenInquiryWithProduct(null)}
              />
            )}
            {activeTab === 'services' && (
              <ServicesPage
                setActiveTab={setActiveTab}
                onOpenInquiry={() => handleOpenInquiryWithProduct(null)}
              />
            )}
            {activeTab === 'gallery' && (
              <GalleryPage onSelectProductForQuote={handleOpenInquiryWithProduct} />
            )}
            {activeTab === 'feedback' && <FeedbackPage />}
            {activeTab === 'contact' && (
              <ContactPage
                selectedProduct={selectedProductForQuote}
                onClearSelectedProduct={() => setSelectedProductForQuote(null)}
                onOpenInquiry={() => handleOpenInquiryWithProduct(null)}
              />
            )}
            {(activeTab === 'admin-login' || (activeTab === 'admin-dashboard' && !isAuthenticatedAdmin)) && (
              <AdminLoginPage
                onLoginSuccess={handleLoginSuccess}
                setActiveTab={setActiveTab}
                sessionExpiredNotice={sessionExpiredNotice}
              />
            )}
            {isAdminDashboard && (
              <AdminDashboard
                adminUser={adminUser}
                setActiveTab={setActiveTab}
                onLogout={handleLogout}
              />
            )}
          </main>

          {/* Footer (Rendered on customer-facing pages) */}
          {isCustomerPage && (
            <Footer
              setActiveTab={setActiveTab}
              onOpenInquiry={() => handleOpenInquiryWithProduct(null)}
            />
          )}
        </div>
      </WorkshopSettingsProvider>
    </LanguageProvider>
  );
}
