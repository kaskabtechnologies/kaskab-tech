import React, { useState } from 'react';
import { Phone, Mail, MessageSquare, Shield, Menu, X, ArrowRight, Zap, ExternalLink } from 'lucide-react';
import { WebsiteSettings } from '../types';

interface HeaderProps {
  settings: WebsiteSettings;
  onOpenQuote: (serviceOrPackage?: string) => void;
  onNavigateToSection: (sectionId: string) => void;
  onOpenAdmin: () => void;
  currentView: 'site' | 'admin';
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  onOpenQuote,
  onNavigateToSection,
  onOpenAdmin,
  currentView
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Services', target: 'services' },
    { label: 'Flyer', target: 'flyer' },
    { label: 'Packages & Prices', target: 'packages' },
    { label: 'IT Products', target: 'products' },
    { label: 'Coverage', target: 'coverage' },
    { label: 'About Us', target: 'about' },
    { label: 'Blog & News', target: 'blog' },
    { label: 'FAQs', target: 'faqs' },
    { label: 'Contact', target: 'contact' },
  ];

  const handleLinkClick = (target: string) => {
    onNavigateToSection(target);
    setMobileMenuOpen(false);
  };

  const whatsappUrl = `https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}?text=Hello%20Kaskab%20Technologies,%20I%20am%20inquiring%20about%20your%20internet%20and%20IT%20solutions.`;

  return (
    <header className="sticky top-0 z-40 w-full transition-all duration-300">
      {/* Top Announcement & Quick Contact Bar */}
      {settings.showAnnouncement && (
        <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-cyan-950 border-b border-cyan-500/20 text-xs py-1.5 px-4">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-slate-300">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="flex h-2 w-2 relative shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
              </span>
              <p className="truncate font-medium text-slate-200">
                {settings.announcementBar}
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0 text-slate-400 text-xs ml-auto">
              <a
                href={`tel:${settings.phone}`}
                className="flex items-center gap-1.5 hover:text-cyan-400 transition-colors"
                title="Call Kaskab Technologies"
              >
                <Phone className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-semibold text-slate-200">{settings.phone}</span>
              </a>
              <span className="text-slate-700 hidden sm:inline">|</span>
              <a
                href={`mailto:${settings.email}`}
                className="hidden md:flex items-center gap-1.5 hover:text-cyan-400 transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-cyan-400" />
                <span>{settings.email}</span>
              </a>
              <span className="text-slate-700 hidden sm:inline">|</span>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors font-medium"
              >
                <MessageSquare className="w-3.5 h-3.5 fill-current" />
                <span className="hidden sm:inline">WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Navigation Bar */}
      <nav className="glass-panel backdrop-blur-xl bg-slate-950/80 border-b border-slate-800/80 py-3.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <button
            onClick={() => onNavigateToSection('hero')}
            className="flex items-center gap-3 text-left group focus:outline-none"
          >
            <div className="relative w-11 h-11 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 p-0.5 shadow-lg shadow-cyan-500/25 group-hover:shadow-cyan-500/45 transition-all overflow-hidden flex items-center justify-center shrink-0">
              <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center overflow-hidden p-0.5">
                <img
                  src={settings.logoUrl || '/assets/aistudio/WhatsApp_Image_2026-09-12_at_02.44.50LOGO_bcc04fcc.jpeg'}
                  alt="Kaskab Technologies Logo"
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-extrabold tracking-tight text-white font-heading">
                  KASKAB
                </span>
                <span className="text-xl font-light text-cyan-400 font-heading">
                  TECH
                </span>
              </div>
              <span className="text-[10px] uppercase tracking-widest text-cyan-400 font-semibold block -mt-1">
                Home of IT • Ghana
              </span>
            </div>
          </button>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-1 text-sm font-medium text-slate-300">
            {navLinks.map(link => (
              <button
                key={link.target}
                onClick={() => handleLinkClick(link.target)}
                className="px-3 py-1.5 rounded-lg hover:text-cyan-400 hover:bg-slate-900/60 transition-colors"
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Action CTAs */}
          <div className="hidden sm:flex items-center gap-3">
            <button
              onClick={() => onOpenQuote()}
              className="relative inline-flex items-center justify-center p-0.5 overflow-hidden text-xs font-semibold rounded-lg group bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-[1.02] active:scale-95 transition-all"
            >
              <span className="relative px-3.5 py-2 transition-all ease-in duration-75 rounded-md flex items-center gap-1.5">
                <span>Get a Quote</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              onClick={onOpenAdmin}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                currentView === 'admin'
                  ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/40 shadow-sm'
                  : 'bg-slate-900/70 text-slate-300 border-slate-700/80 hover:border-cyan-500/40 hover:text-white'
              }`}
              title="Open Secure Owner/Admin Dashboard"
            >
              <Shield className="w-3.5 h-3.5 text-cyan-400" />
              <span>Admin</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => onOpenQuote()}
              className="px-3 py-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg text-xs font-medium sm:hidden"
            >
              Quote
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 pt-3 border-t border-slate-800/80 pb-2 space-y-1">
            <div className="grid grid-cols-2 gap-1 mb-3">
              {navLinks.map(link => (
                <button
                  key={link.target}
                  onClick={() => handleLinkClick(link.target)}
                  className="text-left px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-cyan-400 hover:bg-slate-900/80"
                >
                  {link.label}
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-800/60 flex flex-col gap-2">
              <button
                onClick={() => {
                  onOpenQuote();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-medium text-sm flex items-center justify-center gap-2"
              >
                <span>Request a Quote</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`tel:${settings.phone}`}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200"
                >
                  <Phone className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Call Us</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-emerald-950/40 border border-emerald-800/50 text-xs text-emerald-300"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                  <span>WhatsApp</span>
                </a>
              </div>

              <button
                onClick={() => {
                  onOpenAdmin();
                  setMobileMenuOpen(false);
                }}
                className="w-full mt-1 py-2 rounded-lg bg-slate-900/90 border border-cyan-500/30 text-xs text-cyan-300 flex items-center justify-center gap-1.5 font-medium"
              >
                <Shield className="w-3.5 h-3.5 text-cyan-400" />
                <span>Secure Admin Dashboard</span>
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
