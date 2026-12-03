import React, { useState, useEffect } from 'react';
import { fetchPublicContent } from './services/api';
import { initialDatabase } from './data/initialData';
import { WebsiteSettings, Service, InternetPackage, Product, BlogPost, Testimonial, FAQItem } from './types';

// Components
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { QuoteCalculator } from './components/QuoteCalculator';
import { ServicesSection } from './components/ServicesSection';
import { FlyerSection } from './components/FlyerSection';
import { PackagesSection } from './components/PackagesSection';
import { ProductsSection } from './components/ProductsSection';
import { AboutSection } from './components/AboutSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { BlogSection } from './components/BlogSection';
import { FAQSection } from './components/FAQSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { EnquiryModal } from './components/EnquiryModal';
import { AdminDashboard } from './components/AdminDashboard';

export default function App() {
  const [currentView, setCurrentView] = useState<'site' | 'admin'>('site');
  
  // Site data state
  const [settings, setSettings] = useState<WebsiteSettings>(initialDatabase.settings);
  const [services, setServices] = useState<Service[]>(initialDatabase.services);
  const [packages, setPackages] = useState<InternetPackage[]>(initialDatabase.packages);
  const [products, setProducts] = useState<Product[]>(initialDatabase.products);
  const [blogs, setBlogs] = useState<BlogPost[]>(initialDatabase.blogs);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initialDatabase.testimonials);
  const [faqs, setFaqs] = useState<FAQItem[]>(initialDatabase.faqs);
  const [loading, setLoading] = useState(true);

  // Quote / Enquiry modal state
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [quotePrefill, setQuotePrefill] = useState<string>('');

  // Load public content on mount
  const loadContent = async () => {
    try {
      const data = await fetchPublicContent();
      if (data) {
        if (data.settings) setSettings(data.settings);
        if (data.services) setServices(data.services);
        if (data.packages) setPackages(data.packages);
        if (data.products) setProducts(data.products);
        if (data.blogs) setBlogs(data.blogs);
        if (data.testimonials) setTestimonials(data.testimonials);
        if (data.faqs) setFaqs(data.faqs);

        // Update document title & SEO tags
        if (data.settings?.seoTitle) {
          document.title = data.settings.seoTitle;
        }
        if (data.settings?.seoDescription) {
          const metaDesc = document.querySelector('meta[name="description"]');
          if (metaDesc) metaDesc.setAttribute('content', data.settings.seoDescription);
        }
      }
    } catch (err) {
      console.warn('Error loading public content, using defaults:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContent();

    // Check if URL specifies /admin or #admin
    if (window.location.pathname.startsWith('/admin') || window.location.hash === '#admin') {
      setCurrentView('admin');
    }

    // Handle browser popstate
    const handlePopState = () => {
      if (window.location.pathname.startsWith('/admin') || window.location.hash === '#admin') {
        setCurrentView('admin');
      } else {
        setCurrentView('site');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToSection = (sectionId: string) => {
    if (currentView === 'admin') {
      setCurrentView('site');
      window.history.pushState({}, '', '/');
    }
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 50);
  };

  const handleOpenQuote = (serviceOrPackageName?: string) => {
    setQuotePrefill(serviceOrPackageName || '');
    setIsQuoteModalOpen(true);
  };

  const handleOpenAdmin = () => {
    setCurrentView('admin');
    window.history.pushState({}, '', '#admin');
  };

  const handleBackToSite = () => {
    setCurrentView('site');
    window.history.pushState({}, '', '/');
  };

  return (
    <div className="min-h-screen bg-[#070d1e] text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      
      {currentView === 'admin' ? (
        <AdminDashboard
          onBackToSite={handleBackToSite}
          onRefreshSiteData={loadContent}
        />
      ) : (
        <>
          {/* Main Public Header */}
          <Header
            settings={settings}
            onOpenQuote={handleOpenQuote}
            onNavigateToSection={navigateToSection}
            onOpenAdmin={handleOpenAdmin}
            currentView={currentView}
          />

          <main className="flex-1">
            {/* Hero Section */}
            <Hero
              settings={settings}
              onExploreServices={() => navigateToSection('services')}
              onGetQuote={() => handleOpenQuote()}
              onContactUs={() => navigateToSection('contact')}
            />

            {/* Interactive Quote Calculator in GHS */}
            <QuoteCalculator
              onQuoteReady={({ packageName, estimatedCost, details }) => {
                handleOpenQuote(`${packageName} — ${estimatedCost}`);
              }}
            />

            {/* Our Services Section */}
            <ServicesSection
              services={services}
              onRequestService={serviceTitle => handleOpenQuote(serviceTitle)}
            />

            {/* Official Starlink Service Flyer Showcase */}
            <FlyerSection
              settings={settings}
              onRequestService={topic => handleOpenQuote(topic)}
            />

            {/* Official Flyer Packages & Pricing */}
            <PackagesSection
              packages={packages}
              onRequestPackage={pkgName => handleOpenQuote(pkgName)}
            />

            {/* Products Catalogue Section */}
            <ProductsSection
              products={products}
              onOrderProduct={prodName => handleOpenQuote(`Product Order: ${prodName}`)}
              whatsappNumber={settings.whatsapp}
            />

            {/* About Us & Regional Coverage */}
            <AboutSection
              settings={settings}
              onContactClick={() => navigateToSection('contact')}
            />

            {/* Customer Testimonials */}
            <TestimonialsSection
              testimonials={testimonials}
            />

            {/* Blog & Technology News */}
            <BlogSection
              blogs={blogs}
            />

            {/* Frequently Asked Questions */}
            <FAQSection
              faqs={faqs}
            />

            {/* Contact Us & Enquiry Submission */}
            <ContactSection
              settings={settings}
              services={services}
              packages={packages}
              initialService={quotePrefill}
              onSuccessEnquiry={(id) => {
                console.log('Enquiry logged successfully with id:', id);
              }}
            />
          </main>

          {/* Footer */}
          <Footer
            settings={settings}
            onNavigate={navigateToSection}
            onOpenAdmin={handleOpenAdmin}
          />

          {/* Quotation / Booking Modal */}
          <EnquiryModal
            isOpen={isQuoteModalOpen}
            onClose={() => setIsQuoteModalOpen(false)}
            initialSelection={quotePrefill}
            settings={settings}
            services={services}
            packages={packages}
          />
        </>
      )}

    </div>
  );
}
