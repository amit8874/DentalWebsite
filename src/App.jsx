import React, { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Services from './components/Services';
import WhyAditiDental from './components/WhyAditiDental';
import About from './components/About';
import Testimonials from './components/Testimonials';
import BookingForm from './components/BookingForm';
import ContactInfo from './components/ContactInfo';
import Footer from './components/Footer';
import { OfferTopBar, OfferPopupModal, OfferPlacementBanners } from './components/OfferSlots';
import CustomSectionsRenderer from './components/CustomSectionsRenderer';
import { useSiteData } from './context/SiteDataContext';
import { resolveRoute, normalizeNavHref } from './utils/routing';
import { getPageSeoMeta, applySeoMetaToDocument } from './utils/seoMeta';

const ServiceDetailPage = lazy(() => import('./components/ServiceDetailPage'));
const BlogPage = lazy(() => import('./components/BlogPage'));
const AboutPage = lazy(() => import('./components/AboutPage'));
const ServicesPage = lazy(() => import('./components/ServicesPage'));
const GalleryPage = lazy(() => import('./components/GalleryPage'));
const TestimonialsPage = lazy(() => import('./components/TestimonialsPage'));
const ContactPage = lazy(() => import('./components/ContactPage'));
const ThankYouPage = lazy(() => import('./components/ThankYouPage'));
const FloatingWhatsApp = lazy(() => import('./components/FloatingWhatsApp'));
const ClinicChat = lazy(() => import('./components/ClinicChat'));
const AdminPanel = lazy(() => import('./components/admin/AdminPanel'));

function scrollToSectionId(selector, behavior = 'smooth') {
  if (!selector || !selector.startsWith('#')) return;
  const targetElement = document.querySelector(selector);
  if (targetElement) {
    const headerOffset = 95;
    const elementPosition = targetElement.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
    window.scrollTo({ top: offsetPosition, behavior });
  }
}

export default function App() {
  const { treatmentsMap, treatments, blogs, siteConfig, isLoadedFromServer } = useSiteData();
  const [requestedService, setRequestedService] = useState(null);
  const initialRouteRef = useRef(
    resolveRoute(window.location.pathname, window.location.hash)
  );
  const [currentPage, setCurrentPage] = useState(initialRouteRef.current.page);
  const [activeServiceId, setActiveServiceId] = useState(initialRouteRef.current.serviceId);
  const [activeBlogId, setActiveBlogId] = useState(initialRouteRef.current.blogId);
  const lastTrackedPathRef = useRef(null);

  const vis = siteConfig?.sectionVisibility || {};

  const trackPageView = useCallback(() => {
    const pagePath = window.location.pathname + (window.location.search || '');
    if (lastTrackedPathRef.current === pagePath) return;
    lastTrackedPathRef.current = pagePath;

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', {
        page_path: pagePath,
        page_title: document.title
      });
    }

    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: 'virtual_pageview',
        page_path: pagePath,
        page_location: window.location.href
      });
    }
  }, []);

  useEffect(() => {
    const syncFromLocation = () => {
      const resolved = resolveRoute(
        window.location.pathname,
        window.location.hash,
        isLoadedFromServer ? treatmentsMap : null,
        isLoadedFromServer ? blogs : null
      );
      if (resolved.redirectPath) {
        const anchor = resolved.scrollTo || '';
        window.history.replaceState(null, '', resolved.redirectPath + window.location.search + anchor);
      }
      setCurrentPage(resolved.page);
      setActiveServiceId(resolved.serviceId);
      setActiveBlogId(resolved.blogId);

      if (resolved.scrollTo) {
        setTimeout(() => scrollToSectionId(resolved.scrollTo, 'smooth'), 60);
      } else if (resolved.page === 'thank-you') {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    };

    syncFromLocation();
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, [isLoadedFromServer, treatmentsMap, blogs]);

  // Update document <title>, <meta name="description">, <link rel="canonical">, and OG tags per page
  useEffect(() => {
    if (currentPage === 'treatment' && !treatmentsMap[activeServiceId] && !isLoadedFromServer) return;
    if (currentPage === 'blog' && activeBlogId &&
      !blogs.some((post) => (post.id || post._id) === activeBlogId) && !isLoadedFromServer) return;
    const meta = getPageSeoMeta({
      page: currentPage,
      serviceId: activeServiceId,
      blogId: activeBlogId,
      siteConfig,
      treatments,
      blogs
    });
    applySeoMetaToDocument(meta);
    trackPageView();
  }, [currentPage, activeServiceId, activeBlogId, siteConfig, treatments, blogs, treatmentsMap, isLoadedFromServer, trackPageView]);

  useEffect(() => {
    const trackContactClick = (event) => {
      const link = event.target.closest?.('a[href]');
      if (!link) return;
      if (link.protocol === 'tel:') {
        window.dataLayer?.push({ event: 'clinic_phone_click' });
      } else if (link.hostname === 'wa.me' || link.hostname === 'api.whatsapp.com') {
        window.dataLayer?.push({ event: 'clinic_whatsapp_click' });
      }
    };
    document.addEventListener('click', trackContactClick);
    return () => document.removeEventListener('click', trackContactClick);
  }, []);

  const pushCleanPath = useCallback((nextPath) => {
    const target = nextPath || '/';
    if (window.location.pathname !== target || window.location.hash) {
      window.history.pushState(null, '', target);
    }
  }, []);

  const handleSelectService = useCallback(
    (id) => {
      setActiveServiceId(id);
      setActiveBlogId(null);
      setCurrentPage('treatment');
      pushCleanPath(`/treatment/${encodeURIComponent(id)}`);
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
    [pushCleanPath]
  );

  const handleSelectBlog = useCallback(
    (blogId) => {
      setActiveBlogId(blogId || null);
      setCurrentPage('blog');
      pushCleanPath(blogId ? `/blog/${encodeURIComponent(blogId)}` : '/blog');
    },
    [pushCleanPath]
  );

  const handleBackToHome = useCallback(() => {
    setActiveServiceId(null);
    setActiveBlogId(null);
    setCurrentPage('home');
    pushCleanPath('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pushCleanPath]);

  const openBooking = useCallback((serviceId = null) => {
    if (vis.showBooking === false) {
      setCurrentPage('contact');
      pushCleanPath('/contact');
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    setRequestedService(serviceId);
    setActiveServiceId(null);
    setActiveBlogId(null);
    setCurrentPage('home');
    pushCleanPath('/#booking');
    setTimeout(() => scrollToSectionId('#booking', 'smooth'), 80);
  }, [pushCleanPath, vis.showBooking]);

  const handleBookFromAnywhere = useCallback(() => openBooking(), [openBooking]);

  const handleNavigate = useCallback(
    (targetHref) => {
      const normalized = normalizeNavHref(targetHref);

      if (normalized.startsWith('http://') || normalized.startsWith('https://')) {
        window.open(normalized, '_blank', 'noopener,noreferrer');
        return;
      }

      if (normalized === '#booking' || normalized === '/#booking') {
        handleBookFromAnywhere();
        return;
      }

      // In-page home section anchor (e.g. #services, #about, #why-aditi)
      if (normalized.startsWith('#')) {
        setActiveServiceId(null);
        setActiveBlogId(null);
        setCurrentPage('home');
        pushCleanPath('/');
        setTimeout(() => scrollToSectionId(normalized, 'smooth'), 60);
        return;
      }

      const resolved = resolveRoute(normalized, '', treatmentsMap, blogs);
      const cleanUrl =
        resolved.page === 'home'
          ? '/'
          : resolved.page === 'treatment' && resolved.serviceId
          ? `/treatment/${encodeURIComponent(resolved.serviceId)}`
          : resolved.page === 'blog' && resolved.blogId
          ? `/blog/${encodeURIComponent(resolved.blogId)}`
          : resolved.page === 'not-found' ? normalized : `/${resolved.page}`;

      const wasHome = currentPage === 'home' && resolved.page === 'home';
      setActiveServiceId(resolved.serviceId);
      setActiveBlogId(resolved.blogId);
      setCurrentPage(resolved.page);
      pushCleanPath(cleanUrl);

      if (resolved.scrollTo) {
        setTimeout(() => scrollToSectionId(resolved.scrollTo, 'smooth'), 60);
      } else {
        window.scrollTo({ top: 0, behavior: wasHome ? 'smooth' : 'instant' });
      }
    },
    [currentPage, handleBookFromAnywhere, pushCleanPath, treatmentsMap, blogs]
  );

  // Dedicated Admin Panel Route (/admin)
  if (currentPage === 'admin') {
    return (
      <Suspense
        fallback={
          <div style={{ padding: '4rem', textAlign: 'center', fontFamily: 'var(--font-sans)' }}>
            Loading Doctor Admin Panel...
          </div>
        }
      >
        <AdminPanel onExitAdmin={handleBackToHome} />
      </Suspense>
    );
  }

  // Dedicated Standalone Thank You Page Route (/thank-you) without Header/Footer
  if (currentPage === 'thank-you') {
    return (
      <Suspense fallback={<p className="container section-padding" role="status">Loading your request…</p>}>
        <ThankYouPage onBackToHome={handleBackToHome} onBookAnother={handleBookFromAnywhere} />
      </Suspense>
    );
  }

  return (
    <>
      <OfferTopBar onBookOffer={handleBookFromAnywhere} onNavigate={handleNavigate} />
      <OfferPopupModal onBookOffer={handleBookFromAnywhere} onNavigate={handleNavigate} />
      <Header
        onNavigateHome={handleNavigate}
        onSelectService={handleSelectService}
        activePage={currentPage}
      />

      <Suspense fallback={<p className="container section-padding" role="status">Loading page…</p>}>
        {currentPage === 'not-found' ? (
          <main className="container section-padding">
            <h1>Page not found</h1>
            <p>The page you requested could not be found.</p>
            <a href="/services" className="btn btn-primary">Browse dental treatments</a>
          </main>
        ) : currentPage === 'about' ? (
          <main className="about-page-wrapper" style={{ flexGrow: 1, minHeight: '80vh' }}>
            <AboutPage onBack={handleBackToHome} onBookAppointment={handleBookFromAnywhere} />
            <Footer onNavigate={handleNavigate} />
          </main>
        ) : currentPage === 'services' ? (
          <main className="services-page-wrapper" style={{ flexGrow: 1, minHeight: '80vh' }}>
            <ServicesPage
              onBack={handleBackToHome}
              onSelectService={handleSelectService}
              onBookAppointment={handleBookFromAnywhere}
            />
            <Footer onNavigate={handleNavigate} />
          </main>
        ) : currentPage === 'gallery' ? (
          <main className="gallery-page-wrapper" style={{ flexGrow: 1, minHeight: '80vh' }}>
            <GalleryPage onBack={handleBackToHome} onBookAppointment={handleBookFromAnywhere} />
            <Footer onNavigate={handleNavigate} />
          </main>
        ) : currentPage === 'testimonials' ? (
          <main className="testimonials-page-wrapper" style={{ flexGrow: 1, minHeight: '80vh' }}>
            <TestimonialsPage
              onBack={handleBackToHome}
              onBookAppointment={handleBookFromAnywhere}
            />
            <Footer onNavigate={handleNavigate} />
          </main>
        ) : currentPage === 'blog' ? (
          <main className="blog-page-wrapper" style={{ flexGrow: 1, minHeight: '80vh' }}>
            <BlogPage
              onBack={handleBackToHome}
              onBookAppointment={handleBookFromAnywhere}
              activeBlogId={activeBlogId}
              onSelectBlog={handleSelectBlog}
            />
            <Footer onNavigate={handleNavigate} />
          </main>
        ) : currentPage === 'contact' ? (
          <main className="contact-page-wrapper" style={{ flexGrow: 1, minHeight: '80vh' }}>
            <ContactPage onBack={handleBackToHome} />
            <Footer onNavigate={handleNavigate} />
          </main>
        ) : currentPage === 'treatment' && activeServiceId ? (
          <main className="treatment-page-wrapper" style={{ flexGrow: 1, minHeight: '80vh' }}>
            <ServiceDetailPage
              serviceId={activeServiceId}
              onSelectService={handleSelectService}
              onBack={() => handleNavigate('/services')}
              onBackHome={handleBackToHome}
              onBookService={openBooking}
            />
            <Footer onNavigate={handleNavigate} />
          </main>
        ) : (
          <main className="site-main" style={{ flexGrow: 1 }}>
            <CustomSectionsRenderer targetPage="home" positionSlot="top" onNavigateHome={handleNavigate} />
            <OfferPlacementBanners placement="home-hero" onBookOffer={handleBookFromAnywhere} onNavigate={handleNavigate} />
            {vis.showHero !== false && <Hero onBookAppointment={handleBookFromAnywhere} />}
            <OfferPlacementBanners placement="home-banner" onBookOffer={handleBookFromAnywhere} onNavigate={handleNavigate} />
            <CustomSectionsRenderer targetPage="home" positionSlot="after-hero" onNavigateHome={handleNavigate} />
            {vis.showServices !== false && <Services onSelectService={handleSelectService} />}
            <CustomSectionsRenderer targetPage="home" positionSlot="after-services" onNavigateHome={handleNavigate} />
            {vis.showWhyAditi !== false && <WhyAditiDental />}
            <CustomSectionsRenderer targetPage="home" positionSlot="after-why-aditi" onNavigateHome={handleNavigate} />
            {vis.showAbout !== false && <About onNavigate={handleNavigate} />}
            <CustomSectionsRenderer targetPage="home" positionSlot="after-about" onNavigateHome={handleNavigate} />
            {vis.showTestimonials !== false && <Testimonials />}
            <CustomSectionsRenderer targetPage="home" positionSlot="after-testimonials" onNavigateHome={handleNavigate} />
            {vis.showBooking !== false && <BookingForm sourcePage="home-booking" requestedService={requestedService} onSuccess={() => handleNavigate('/thank-you')} />}
            {vis.showContact !== false && <ContactInfo />}
            <CustomSectionsRenderer targetPage="home" positionSlot="before-footer" onNavigateHome={handleNavigate} />
            <Footer onNavigate={handleNavigate} />
          </main>
        )}

      </Suspense>
      <Suspense fallback={null}>
        <FloatingWhatsApp desktopOnly={currentPage === 'treatment'} />
        {(currentPage === 'home' || currentPage === 'treatment') && <ClinicChat />}
      </Suspense>
    </>
  );
}
